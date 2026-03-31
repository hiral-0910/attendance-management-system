// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const path = require("path"); // ✅ ADD


// const { sequelize } = require('./models');
// const routes = require('./routes');

// const app = express();

// app.use(cors({ origin: 'http://localhost:5000', credentials: true }));
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // ✅ VERY IMPORTANT LINE
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// app.use('/api', routes);

// app.get('/health', (req, res) => res.json({ status: 'OK', message: 'Attendance API Running' }));

// app.use((err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).json({ success: false, message: 'Internal Server Error' });
// });

// const PORT = process.env.PORT || 5000;

// sequelize.sync({ alter: true })
//   .then(() => {
//     console.log('✅ Database synced');
//     app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
//   })
//   .catch(err => {
//     console.error('❌ DB sync failed:', err.message);
//     process.exit(1);
//   });




require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { sequelize } = require('./models');
const routes = require('./routes');
const { startCronJobs } = require('./utils/cronJobs'); // ✅ NEW

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', routes);

app.get('/health', (req, res) => res.json({ status: 'OK', message: 'Attendance API Running' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true })
  .then(() => {
    console.log('✅ Database synced');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      startCronJobs(); // ✅ Start cron job after server is up
    });
  })
  .catch(err => {
    console.error('❌ DB sync failed:', err.message);
    process.exit(1);
  });
