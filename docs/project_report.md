# Project Report: Online Bidding System

## 1. Title
**Online Bidding System (Auction Web Application)**
**Developed By:** Rushil
**Repository / Version:** v2.0.2

---

## 2. Index
1. Title
2. Index
3. Introduction
4. Objectives of the Project
5. System Overview
6. Technologies Used
7. System Architecture
8. Database Description
9. Implementation / Module Description
10. Output Screenshots
11. Testing and Results
12. Conclusion
13. References

---

## 3. Introduction
The Online Bidding System is a web-based decentralized online platform that allows users to create auctions, bid on products dynamically, and manage transactions seamlessly. With real-time updates and an intuitive user interface, the application mimics real-life auction environments without requiring users to be geographically present. It incorporates essential features like anti-sniping mechanisms, automated bidding updates, and role-based access management to ensure a transparent, fair, and secure environment for buyers and sellers.

---

## 4. Objectives of the Project
- **Real-Time Bidding:** To implement a live, zero-latency bidding architecture where all clients are instantly notified of new bids.
- **Fairness & Transparency:** Implement an anti-sniping mechanism (e.g., auto-extending the auction if a bid is placed in the final moments) to ensure fair play.
- **Scalability:** To build an asynchronous, robust backend capable of serving multiple auctions and connections concurrently.
- **User Engagement:** Provide users with interactive dashboard tools, bid logs, notifications, and watchlists.
- **Secure Authentication:** To secure user data using JWT (JSON Web Tokens) and bcrypt for password hashing.

---

## 5. System Overview
The system acts as a digital marketplace tailored for auctions. Users can sign up as buyers or sellers (or both). A registered seller can list a product with details such as starting price, reserve price, images, and the auction time frame. Buyers can browse these listings, view the current highest bid, and place their bids dynamically. When an auction’s time ends, the system evaluates the bids, determines the winner based on the highest bid (that meets the reserve price), securely manages the logs, and issues relevant notifications.

---

## 6. Technologies Used
### Frontend (Client-Side)
- **Framework:** React.js (v19) powered by Vite.
- **State Management:** Redux Toolkit & React Query (Tanstack Query).
- **Styling:** Tailwind CSS (v4) for highly responsive and modern aesthetics.
- **Real-Time Communication:** Socket.io-client.
- **Routing:** React Router.

### Backend (Server-Side)
- **Runtime Environment:** Node.js.
- **Framework:** Express.js (v5.1).
- **Real-Time Communication:** Socket.io (WebSocket implementation).
- **Authentication & Security:** JWT (JSON Web Tokens), bcrypt.
- **FileUploads / Storage:** Multer (for image uploads).
- **Email/Notifications:** Resend API.

### Database
- **DBMS:** MongoDB.
- **ODM:** Mongoose.

---

## 7. System Architecture
The application uses a standard **Client-Server MVC (Model-View-Controller)** pattern enhanced with WebSockets for real-time capabilities. 

1. **Client Layer:** Consists of dynamic React components fetching data via Axios. State caching is handled by React Query, and global states (like User Auth) are managed by Redux.
2. **WebSocket Layer (Real-time Engine):** Acts as the bridge between the client and server to instantly push bid updates and auction timer extensions without requiring page reloads.
3. **Application Server (Backend):** Handles REST API routes, middleware validation, authorization, image upload handling, and interaction with the database.
4. **Database Layer:** A MongoDB instance configured with strategic compound indexes to allow lightning-fast O(1) reads for retrieving active auctions and specific user bid histories.

---

## 8. Database Description
The database is non-relational (MongoDB) consisting of several robust collections designed for high-performance reading and writing. Key models include:

### 8.1 User Model (`users` collection)
Stores authentication details, roles, and session metadata.
- **Attributes:** `name`, `email`, `password` (hashed), `avatar`, `role` (user/admin), `location`, `ipAddress`, `lastLogin`.
- **Indexes:** Unique index on `email`.

### 8.2 Auction Model (`auctions` collection)
Serves as the core entity holding product and auction lifecycle data.
- **Attributes:** `title`, `description`, `categoryId`, `seller` (Ref User), `startingPrice`, `currentPrice`, `reservePrice`, `status` (draft/active/ended/cancelled), `images`, `startDate`, `endDate`, `winner` (Ref User), `totalBids`, `extensionCount`.
- **Indexes:** Optimized partial indexes on `{ status: 1, endDate: 1 }` to quickly load active feeds.

### 8.3 Bid Model (`bids` collection)
Stores the ledger of all platform bids to ensure transaction history relies on an append-only log.
- **Attributes:** `auctionId` (Ref Auction), `bidderId` (Ref User), `amount`, `status` (active/outbid/won).
- **Indexes:** `{ auctionId: 1, amount: -1 }` to rapidly find the maximum bid.

### 8.4 Auxiliary Models
- **Category:** Handles product categorizations.
- **Notification:** Manages alerts for users (e.g., "You have been outbid").
- **Watchlist & Reviews:** Allow users to save auctions and rate sellers/buyers.

---

## 9. Implementation / Module Description

### 9.1 Authentication & Authorization Module
- **Registration/Login:** Secure signup with password hashing. Issue JWT tokens mapped to HTTP-only cookies for persistent, secure sessions.
- **Access Control:** Route guarding distinguishes between guest viewers, authenticated users (bidders/sellers), and administrators.

### 9.2 Auction Management Module
- **Create Listing:** Sellers upload item images (via Multer), set the base price, and define duration.
- **Dashboard:** Users have access to their active listings, past participation, and won items.
- **Anti-Sniping Engine:** If a bid is placed in the last few minutes, the backend automatically increments the `endDate` (modifying `extensionCount`), giving other participants a fair chance to counter-bid.

### 9.3 Real-Time Bidding Engine
- Built over `Socket.io`. Clients join a specific "Auction Room" based on the `auctionId`.
- When a bid is placed via the REST API, the validation logic strictly checks if the amount is greater than the `currentPrice`. Once validated and persisted, an event `new-bid` is broadcasted to all users in that specific socket room to instantly update the UI.

### 9.4 Notification System
Generates automated, in-app, or email alerts when users are outbid, when an auction successfully ends with them as the winner, or if an item they watch is receiving heavy bidding activity.

---

## 10. Output Screenshots
*(Note: Please attach or insert the exact UI screenshots in this section before final submission)*
- **Figure 1:** System Landing Page / Home Page.
- **Figure 2:** User Login & Registration Screens.
- **Figure 3:** Create Auction / Listing Form.
- **Figure 4:** Live Auction View (showing the real-time timer and bid panel).
- **Figure 5:** User Profile / Analytics Dashboard.

---

## 11. Testing and Results
Testing was performed to ensure high availability and bug-free logic.

- **Unit Testing:** Individual validation logic on schemas (e.g., ensuring `Bid` cannot be less than the `Starting Price`).
- **Integration Testing:** API route testing (using tools like Postman) to verify End-to-End data flow from User creation -> Auction initialization -> Placing a Bid.
- **WebSocket Testing:** Simulating multiple browser tabs placing simultaneous bids to verify that the atomic updates in MongoDB accurately process race conditions and the UI updates simultaneously for all clients.
- **Results:** The anti-sniping mechanism correctly triggers on late bids. Bidding conflicts are securely handled by the backend validating highest-bid comparisons before database insertion.

---

## 12. Conclusion
The Online Bidding System successfully provides a highly interactive and secure platform for dynamic product auctions. By integrating a React/Redux frontend with an Express/MongoDB backend over WebSockets, the project delivers a realistic, real-time auctioning experience. It scales efficiently keeping database queries optimized through smart indexing, fulfilling the core objective of a transparent, zero-latency digital marketplace.

---

## 13. References
- React Documentation: [https://react.dev/](https://react.dev/)
- Express JS framework: [https://expressjs.com/](https://expressjs.com/)
- Mongoose Validation and Schema: [https://mongoosejs.com/docs/guide.html](https://mongoosejs.com/docs/guide.html)
- Socket.IO Documentation: [https://socket.io/docs/v4/](https://socket.io/docs/v4/)
- Tailwind CSS: [https://tailwindcss.com/](https://tailwindcss.com/)
