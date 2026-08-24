const multer = require('multer');
const path = require('path');

// Multer Depolama (Storage) Ayarları
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Profil fotoğrafı mı yoksa post fotoğrafı mı olduğunu 'fieldname' (input name) ile anlıyoruz
    if (file.fieldname === 'profile_image') {
      cb(null, 'uploads/profiles/');
    } else if (file.fieldname === 'post_image') {
      cb(null, 'uploads/posts/');
    } else {
      cb(null, 'uploads/');
    }
  },
  filename: function (req, file, cb) {
    // Aynı isimdeki dosyalar üst üste binmesin diye dosya isminin başına benzersiz bir sayı (Tarih damgası) ekliyoruz
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname)); // örn: 1629837482-123.jpg
  }
});

// Yüklenen dosyaları filtreleme (Sadece belirli resim formatlarına izin veriyoruz)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Sadece .jpg, .png ve .gif formatlarına izin verilmektedir!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // Maksimum 5MB dosya boyutu
});

module.exports = upload;
