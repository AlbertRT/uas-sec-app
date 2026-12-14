// Hash SRI dari file asli. Kalau kamu sengaja mengubah public/third-party/stats.js (misalnya untuk
// demo), mode secure akan memblokirnya. Hitung ulang dengan:
//   echo "sha384-$(openssl dgst -sha384 -binary public/third-party/stats.js | openssl base64 -A)"
export const STATS_SCRIPT = {
    src: "/third-party/stats.js",
    integrity: "sha384-dMdpQOUaB7hvT35vckNSYAyQJ63Lj4MGj1BYxOqrAJBLiUOhwVLToqkIn320SjuK",
};