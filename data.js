// RISE local configuration — no Google Sheets dependency.
// Recipes are generated on demand by the secure Vercel AI endpoints.
let recipes = [];
let ingredientsList = [];
let unitsList = [
  { English: "Piece", Hindi: "नग" },
  { English: "Gm", Hindi: "ग्राम" },
  { English: "Kg", Hindi: "किलो" },
  { English: "ml", Hindi: "मिलीलीटर" },
  { English: "Liter", Hindi: "लीटर" },
  { English: "Cup", Hindi: "कप" },
  { English: "Tbsp", Hindi: "बड़ा चम्मच" },
  { English: "Tsp", Hindi: "छोटा चम्मच" }
];
let dietPlans = [];

const categories = ["All", "Rice", "Vegetable", "Paneer", "Dal", "Breakfast", "Egg", "NonVeg", "Healthy", "Drink"];
const categoryHindiMap = {
  All:"सभी", Rice:"चावल", Vegetable:"सब्ज़ी", Paneer:"पनीर", Dal:"दाल",
  Breakfast:"नाश्ता", Egg:"अंडा", NonVeg:"मांसाहारी", Healthy:"स्वस्थ", Drink:"पेय"
};

const affiliateProducts = [
  { id:1, name:"Protein Powder", hindiName:"प्रोटीन पाउडर", price:"₹999", link:"YOUR_AFFILIATE_LINK" },
  { id:2, name:"Kitchen Knife", hindiName:"रसोई का चाकू", price:"₹499", link:"YOUR_AFFILIATE_LINK" },
  { id:3, name:"Non Stick Pan", hindiName:"नॉन स्टिक पैन", price:"₹799", link:"YOUR_AFFILIATE_LINK" },
  { id:4, name:"Mixer Blender", hindiName:"मिक्सर ब्लेंडर", price:"₹1499", link:"YOUR_AFFILIATE_LINK" }
];
const appConfig = { phoneNumber:"YOUR_PHONE_NUMBER", upiId:"YOUR_UPI_ID", whatsappNumber:"YOUR_PHONE_NUMBER" };
