// Konfigurasi situs Alam Pratama Tour.
// Nilai firebase di bawah diisi dari Firebase Console -> Project settings -> Your apps (Web app).
// Kunci web Firebase memang boleh terlihat publik; yang menjaga data adalah firestore.rules.
window.APT_CONFIG = {
  firebase: {
    apiKey: "ISI_DARI_FIREBASE_CONSOLE",
    authDomain: "alam-pratama-tour.firebaseapp.com",
    projectId: "alam-pratama-tour",
    storageBucket: "alam-pratama-tour.appspot.com",
    messagingSenderId: "",
    appId: ""
  },
  // Alamat situs setelah tayang (dipakai untuk tautan pelacak di pesan WhatsApp).
  siteUrl: "https://dewatalaptop.github.io/alam-pratama-tour/"
};
