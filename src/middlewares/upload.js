import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const createStorage = (folder) =>
  new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `medlink/${folder}`,
      allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'doc', 'docx'],
      type: 'upload',
    },
  });

// ✅ منفصل للـ health reports عشان يحفظ الـ extension
const createRawStorage = (folder) =>
  new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
      const ext = file.originalname.split('.').pop().toLowerCase();
      return {
        folder: `medlink/${folder}`,
        resource_type: 'raw',
        type: 'upload',
        format: ext, // ✅ بياخد الـ extension من اسم الملف الأصلي
        access_mode: 'public',
      };
    },
  });

export const uploadProfilePhoto = multer({ storage: createStorage('profiles') }).single('profilePhoto');
export const uploadCertifications = multer({ storage: createStorage('certifications') }).array('certificationFiles', 10);
export const uploadHealthReport = multer({ storage: createRawStorage('health-reports') }).single('file'); // ✅