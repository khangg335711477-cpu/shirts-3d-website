/* ============================================================
   YAHAN SE SAB KUCH CHANGE KAREIN
   " " ke andar wali cheez badlein, save karein, page refresh karein.
   ============================================================ */

const SHOP = {
  name: "Dhaaga",                 // brand ka naam
  currency: "Rs",
  whatsapp: "",                   // e.g. "923001234567" (+ aur space ke baghair). Khali ho to order button band rehta hai
  email: "hello@example.com",
  address: "Your shop address, your city",
  customPrice: 2990,              // customer ke apne design wali shirt ki qeemat
  animation: "on",                // "on" = hamesha chale, "auto" = jis ne device par animation band ki ho us ke liye kam ho jaye
};

/* ------------------------------------------------------------
   SHIRTS: nayi shirt ke liye poora { ... }, block copy karein.
   word    : peechay bara lafz (4 se 7 huroof sab se achhe)
   color   : shirt ka rang        bg    : screen ka rang
   ink     : print ka rang        ink2  : print ka doosra rang
   print   : "stack" "sun" "waves" "dots" "stripes" "small"
   says    : shirt par likha lafz
   sleeve  : "short" ya "long"
   image   : apna design shirt par: "images/logo.png" (baghair background PNG).
             Is ke liye site START.bat se kholein.
   ------------------------------------------------------------ */
const SHIRTS = [
  { name: "Heat Tee", word: "HEAT", price: 2490, text: "Stacked type, front and back.", sizes: ["S", "M", "L", "XL"],
    color: "#d8291b", bg: "#ec3a26", ink: "#fff4e4", ink2: "#ffb199", print: "stack", says: "HEAT", sleeve: "short", image: "" },
  { name: "Tide Long Sleeve", word: "TIDE", price: 3290, text: "Rolling lines across the chest.", sizes: ["S", "M", "L", "XL"],
    color: "#1b3fbf", bg: "#2550e0", ink: "#d9f1ff", ink2: "#7db8ff", print: "waves", says: "TIDE", sleeve: "long", image: "" },
  { name: "Sunday Tee", word: "SUNDAY", price: 2490, text: "A big low sun for slow mornings.", sizes: ["S", "M", "L", "XL"],
    color: "#f3f0ea", bg: "#ffbe1a", ink: "#ea4a1f", ink2: "#f59a1c", print: "sun", says: "SUNDAY", sleeve: "short", image: "" },
  { name: "Night Shift Tee", word: "NIGHT", price: 2690, text: "Black cotton, one small chest mark.", sizes: ["M", "L", "XL"],
    color: "#1d1e23", bg: "#30323b", ink: "#f4f4f4", ink2: "#8f93a3", print: "small", says: "NIGHT", sleeve: "short", image: "" },
  { name: "Bloom Tee", word: "BLOOM", price: 2490, text: "Growing dots, soft pink cotton.", sizes: ["S", "M", "L", "XL"],
    color: "#f2a0ba", bg: "#f7b4c9", ink: "#a3123f", ink2: "#d93a6a", print: "dots", says: "BLOOM", sleeve: "short", image: "" },
  { name: "Harbour Long Sleeve", word: "HARBOUR", price: 3490, text: "Woven stripes all the way round.", sizes: ["S", "M", "L"],
    color: "#f1eee6", bg: "#7fb9dd", ink: "#17325c", ink2: "#17325c", print: "stripes", says: "", sleeve: "long", image: "" },
];

/* "Apna design" section ke rang: [shirt ka rang, screen ka rang, rang ka naam] */
const COLORS = [
  ["#f3f1ec", "#ffbe1a", "White"], ["#1d1e23", "#ec3a26", "Black"], ["#d8291b", "#f7b4c9", "Red"],
  ["#1b3fbf", "#7fb9dd", "Blue"], ["#f2a0ba", "#2550e0", "Pink"], ["#f0b417", "#30323b", "Yellow"],
];
