/**
 * AI-based clothing detection using TensorFlow.js + MobileNet
 * Uses pure JS (no native bindings) - works on all platforms including Windows + Node 24
 */

import * as tf from '@tensorflow/tfjs';
import * as mobilenet from '@tensorflow-models/mobilenet';
import sharp from 'sharp';

// MobileNet model instance - loaded once on server start
let model = null;

// Valid clothing keywords (case-insensitive substring match)
const VALID_CLOTHING_KEYWORDS = [
  'shirt', 't-shirt', 'tshirt', 'jeans', 'jean', 'jacket', 'coat',
  'dress', 'sweater', 'sweatshirt', 'jersey', 'vest', 'cardigan',
  'skirt', 'shorts', 'pants', 'trouser', 'blouse', 'sandal', 'sneaker',
  'shoe', 'boot', 'maillot', 'bikini', 'swimsuit', 'bathing',
  'kimono', 'gown', 'poncho', 'uniform', 'mask'
];

// Invalid keywords - explicitly reject non-clothing items
const INVALID_KEYWORDS = [
  'car', 'automobile', 'phone', 'laptop', 'computer', 'monitor',
  'food', 'animal', 'dog', 'cat', 'bird', 'fish', 'elephant',
  'television', 'camera', 'clock', 'furniture', 'building'
];

const MIN_CONFIDENCE = 0.3;
const MOBILENET_INPUT_SIZE = 224;

/**
 * Load MobileNet model once. Call this on server startup.
 */
export async function loadModel() {
  if (model) return model;
  console.log('[AI] Loading MobileNet model...');
  model = await mobilenet.load({ version: 2, alpha: 1.0 });
  console.log('[AI] MobileNet model loaded successfully');
  return model;
}

export function isModelLoaded() {
  return model !== null;
}

function isClothingPrediction(className, probability) {
  if (probability < MIN_CONFIDENCE) return false;
  const lower = className.toLowerCase();
  if (INVALID_KEYWORDS.some(kw => lower.includes(kw))) return false;
  return VALID_CLOTHING_KEYWORDS.some(kw => lower.includes(kw));
}

/**
 * Decode image with sharp and convert to tensor (no native tfjs-node required)
 */
async function imageToTensor(imagePath) {
  const { data, info } = await sharp(imagePath)
    .resize(MOBILENET_INPUT_SIZE, MOBILENET_INPUT_SIZE)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Sharp outputs [R,G,B,R,G,B,...] - convert to tensor [H, W, 3] for MobileNet
  const pixels = new Uint8Array(data);
  return tf.tensor3d(pixels, [info.height, info.width, info.channels], 'int32');
}

/**
 * Detect if an image contains clothing using MobileNet classification.
 */
export async function detectClothing(imagePath) {
  if (!model) {
    console.warn('[AI] Model not loaded - skipping clothing validation');
    return { isClothing: true, predictions: [] };
  }

  let imageTensor;
  try {
    imageTensor = await imageToTensor(imagePath);
    const predictions = await model.classify(imageTensor);

    console.log('[AI] Predictions:', predictions.map(p => `${p.className} (${(p.probability * 100).toFixed(1)}%)`).join(', '));

    const hasClothing = predictions.some(
      p => isClothingPrediction(p.className, p.probability)
    );

    return {
      isClothing: hasClothing,
      predictions: predictions.map(p => ({
        className: p.className,
        probability: p.probability
      }))
    };
  } finally {
    if (imageTensor) imageTensor.dispose();
  }
}

export function suggestCategoryFromPredictions(predictions) {
  const mapping = {
    shirt: 'Shirt', 't-shirt': 'Shirt', tshirt: 'Shirt', blouse: 'Shirt',
    jeans: 'Pants', jean: 'Pants', pants: 'Pants', trouser: 'Pants',
    shorts: 'Shorts', dress: 'Dress', gown: 'Dress',
    jacket: 'Jacket', coat: 'Jacket',
    sweater: 'Sweater', sweatshirt: 'Sweater', jersey: 'Sweater', cardigan: 'Sweater',
    skirt: 'Skirt',
    sandal: 'Shoes', sneaker: 'Shoes', shoe: 'Shoes', boot: 'Shoes'
  };
  for (const p of predictions) {
    if (p.probability < MIN_CONFIDENCE) continue;
    const lower = p.className.toLowerCase();
    for (const [keyword, category] of Object.entries(mapping)) {
      if (lower.includes(keyword)) return category;
    }
  }
  return null;
}
