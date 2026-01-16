const crypto = require('crypto');
const { SentryErrorLogging } = require('./exceptionHandler'); // Optional, based on your setup

// Constants
const ALGORITHM = process.env.CODE_ENCRYPTION_ALGORITHM; 
const ENCRYPTION_KEY = process.env.CODE_ENCRYPTION_KEY; 
const IV_LENGTH = 16; // AES block size (in bytes)

class HashService {
  /**
   * Generate a custom encrypted code with userId, agencyId, and timestamp
   * @param {string} userId 
   * @param {string} agencyId 
   * @param {number} timestamp - UNIX timestamp
   * @returns {Promise<string|null>} - Encrypted code or null on error
   */
  async generateHash(userId, agencyId, timestamp) {
    try {
      const payload = `${userId}|${agencyId}|${timestamp}`;
      const iv = crypto.randomBytes(IV_LENGTH); // Initialization vector
      console.log(ENCRYPTION_KEY.length);
      const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

      let encrypted = cipher.update(payload, 'utf8', 'base64');
      encrypted += cipher.final('base64');

      // Combine IV and encrypted string and use URL-safe encoding
      let encryptedCode = `${iv.toString('base64')}:${encrypted}`;
      encryptedCode = this.base64UrlEncode(encryptedCode); // Make it URL-safe

      return encryptedCode;
    } catch (error) {
      SentryErrorLogging(error);
      console.error('Error generating encrypted code:', error);
      return null;
    }
  }

  /**
   * Decode and decrypt the encrypted code
   * @param {string} encryptedCode - Encrypted code to decrypt
   * @returns {Promise<string|null>} - Decrypted payload or null on error
   */
  async decryptHash(encryptedCode) {
    try {
      const decoded = this.base64UrlDecode(encryptedCode); // Decode from URL-safe format
      const [ivBase64, encryptedData] = decoded.split(':');

      const iv = Buffer.from(ivBase64, 'base64');
      const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

      let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted; // e.g., "userId|agencyId|timestamp"
    } catch (error) {
      SentryErrorLogging(error);
      console.error('Error decrypting code:', error);
      return null;
    }
  }

  /**
   * URL-safe Base64 encoding
   * @param {string} input - Base64 string to encode
   * @returns {string} - URL-safe encoded string
   */
  base64UrlEncode(input) {
    return input.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  /**
   * URL-safe Base64 decoding
   * @param {string} input - URL-safe encoded string to decode
   * @returns {string} - Original Base64 string
   */
  base64UrlDecode(input) {
    input = input.replace(/-/g, '+').replace(/_/g, '/');
    const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
    return input + pad;
  }
}

module.exports = { HashService };
