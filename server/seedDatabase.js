import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

import User from "./models/user.model.js";
import Auction from "./models/auction.model.js";
import Bid from "./models/bid.model.js";

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/auction";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log("Connected to DB for seeding");
  } catch (error) {
    console.error("DB connection error", error);
    process.exit(1);
  }
};

const runSeeder = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await User.deleteMany({});
  await Auction.deleteMany({});
  await Bid.deleteMany({});

  console.log("Creating users...");
  const usersToCreate = [];
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash("password123", salt);

  for (let i = 1; i <= 6; i++) {
    usersToCreate.push({
      name: `User ${i}`,
      email: `user${i}@example.com`,
      password: hashedPassword,
      role: "user",
      avatar: `https://i.pravatar.cc/150?u=${i}`
    });
  }

  const users = await User.insertMany(usersToCreate);
  console.log(`Created ${users.length} users`);

  console.log("Creating auctions...");
  const titles = [
    "Vintage Rolex Watch",
    "Signed Baseball",
    "Antique Wooden Chair",
    "Rare Pokemon Card",
    "1960s Electric Guitar",
    "Luxury Leather Briefcase"
  ];

  const auctionsToCreate = [];
  
  for (let i = 0; i < 6; i++) {
    const isEnded = i >= 4; // Last 2 are ended
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (isEnded ? 5 : 1)); // start 1 to 5 days ago
    
    const endDate = new Date();
    if (isEnded) {
      endDate.setDate(endDate.getDate() - 1); // ended 1 day ago
    } else {
      endDate.setDate(endDate.getDate() + 5); // ends in 5 days
    }

    auctionsToCreate.push({
      title: titles[i],
      description: `This is a highly sought after ${titles[i]} in excellent condition. Perfect for collectors!`,
      seller: users[i]._id,
      startingPrice: 100 + i * 50,
      currentPrice: 100 + i * 50,
      images: [`https://picsum.photos/seed/${i + 100}/800/800`], // Standard online generic images
      startDate,
      endDate,
      status: isEnded ? "ended" : "active",
      totalBids: 0,
      isSold: false,
    });
  }

  const auctions = await Auction.insertMany(auctionsToCreate);
  console.log(`Created ${auctions.length} auctions`);

  console.log("Creating bids...");
  for (let i = 0; i < auctions.length; i++) {
    const auction = auctions[i];
    const isEnded = auction.status === "ended";
    let currentPrice = auction.startingPrice;
    let highestBidder = null;
    let totalBids = 0;

    // 4 bids per auction
    for (let j = 0; j < 4; j++) {
      // Pick a random user who is NOT the seller
      let bidderIndex;
      do {
        bidderIndex = Math.floor(Math.random() * users.length);
      } while (users[bidderIndex]._id.toString() === auction.seller.toString());

      const bidder = users[bidderIndex];
      const bidAmount = currentPrice + 20 + Math.floor(Math.random() * 30);
      
      const bid = new Bid({
        auctionId: auction._id,
        bidderId: bidder._id,
        amount: bidAmount,
        status: isEnded && j === 3 ? "won" : "outbid" // won if ended and it's the last highest bid
      });
      await bid.save();

      currentPrice = bidAmount;
      highestBidder = bidder._id;
      totalBids++;
    }

    // Update auction with new current price and bids
    auction.currentPrice = currentPrice;
    auction.totalBids = totalBids;
    
    // If ended, set the winner
    if (isEnded && highestBidder) {
      auction.winner = highestBidder;
      auction.isSold = true;
      // Mark highest bid as won technically handled via last loop
    }
    await auction.save();
  }
  
  console.log("Bids created and auctions updated!");
  console.log("Database seeded successfully.");
  process.exit(0);
};

runSeeder();
