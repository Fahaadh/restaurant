const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded images
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB Atlas connection
mongoose
  .connect(
    "mongodb+srv://fahadhasif6:fahad@cluster0.cip0vib.mongodb.net/menu?retryWrites=true&w=majority&appName=Cluster0",
    { useNewUrlParser: true, useUnifiedTopology: true }
  )
  .then(() => console.log("MongoDB Atlas connected"))
  .catch((err) => console.log(err));

// Schema
const itemSchema = new mongoose.Schema({
  name: String,
  type: String,   
  description: String,
  price: Number,  
  image: String   
});
const Item = mongoose.model("Item", itemSchema);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// Add item 
app.post("/api/items", upload.single("image"), async (req, res) => {
  try {
    const { name, type, description, price } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    const newItem = new Item({ name, type, description, price, image });
    await newItem.save();
    res.json(newItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get items by type
app.get("/api/items/:type", async (req, res) => {
  const items = await Item.find({ type: req.params.type });
  res.json(items);
});

// Delete item
app.delete("/api/items/:id", async (req, res) => {
  await Item.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

// Start server
app.listen(5000, () => console.log("Server running on http://localhost:5000"));
