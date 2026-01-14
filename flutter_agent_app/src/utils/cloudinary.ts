import axios from 'axios';

const CLOUDINARY_CLOUD_NAME = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

/**
 * رفع صورة إلى Cloudinary
 * @param imageUri - مسار الصورة المحلي
 * @param folder - المجلد في Cloudinary
 * @returns رابط الصورة المرفوعة
 */
export const uploadImage = async (
  imageUri: string,
  folder: string = 'wasalni'
): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      type: 'image/jpeg',
      name: `${Date.now()}.jpg`,
    } as any);
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder', folder);

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data.secure_url;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
};

/**
 * ضغط الصورة قبل الرفع
 * @param imageUri - مسار الصورة
 * @returns الصورة المضغوطة
 */
export const compressImage = async (imageUri: string): Promise<string> => {
  // في React Native، يمكن استخدام react-native-image-resizer
  // هذا مثال مبسط
  return imageUri;
};

/**
 * رفع صورة الهوية
 */
export const uploadIdImage = async (imageUri: string): Promise<string> => {
  return uploadImage(imageUri, 'wasalni/ids');
};

/**
 * رفع صورة شخصية
 */
export const uploadProfileImage = async (imageUri: string): Promise<string> => {
  return uploadImage(imageUri, 'wasalni/profiles');
};

/**
 * رفع إثبات التسليم
 */
export const uploadDeliveryProof = async (imageUri: string): Promise<string> => {
  return uploadImage(imageUri, 'wasalni/delivery-proofs');
};
