/**
 * pageImageStorage.js — where a page's logo and Wallet banner are stored.
 * ─────────────────────────────────────────────────────────────
 * Production (APP_ENV not "staging"): the two folders used so far.
 *
 * Staging (AV2-4B): folders of its own, and only in a Cloudinary account
 * that is not production's. An upload replaces the image with the same
 * name, so a staging server that reached the production account could
 * overwrite a customer's image. It refuses instead of uploading.
 * ─────────────────────────────────────────────────────────────
 */
const stagingPolicy = require('./stagingPolicy');

const PRODUCTION_FOLDERS = Object.freeze({ logo: 'qraivy-logos', walletBanner: 'qraivy-wallet-strips' });
const STAGING_FOLDERS = Object.freeze({ logo: 'qraivy-logos-staging', walletBanner: 'qraivy-wallet-strips-staging' });
// Not a secret: it is part of every public image address.
const PRODUCTION_CLOUD_NAME = 'dwqc6n7rn';

function folderFor(kind, isStaging, cloudName) {
  if (!Object.prototype.hasOwnProperty.call(PRODUCTION_FOLDERS, kind)) throw new Error('Unknown image kind.');
  if (!isStaging) return PRODUCTION_FOLDERS[kind];
  const cloud = String(cloudName || '').trim().toLowerCase();
  if (!cloud || cloud === PRODUCTION_CLOUD_NAME) throw new Error('Image uploads are off: this preview has no storage of its own.');
  return STAGING_FOLDERS[kind];
}

const imageFolder = (kind) => folderFor(kind, stagingPolicy.isStaging, process.env.CLOUDINARY_CLOUD_NAME);

module.exports = { imageFolder, folderFor, PRODUCTION_FOLDERS, STAGING_FOLDERS, PRODUCTION_CLOUD_NAME };
