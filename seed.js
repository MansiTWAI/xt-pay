require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User'); // Ensure these paths are correct for your folder structure
const Transaction = require('./src/models/Transaction');
const Offer = require('./src/models/Offer');
const Service = require('./src/models/Service');
const QuickAction = require('./src/models/QuickAction');

const seedUsers = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      console.error('❌ Error: MONGODB_URI is missing in .env');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🚀 XtPay Database Connected...');

    // Wipe existing data for a clean slate
    await User.deleteMany();
    await Transaction.deleteMany();
    await Offer.deleteMany();
await Service.deleteMany();
await QuickAction.deleteMany();
    console.log('🧹 Existing users & transactions cleared.');

    // Security Setup
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);
    const mpin = await bcrypt.hash('1234', salt);

    const usersToCreate = [
      { 
        name: 'Mansi Shukla', 
        email: 'mansi@xtpay.com', 
        phone: '9999911111', 
        upiId: 'mansi@xtpay', 
        password, 
        mpin, 
        balance: 10000, 
        wallet: 500 // Adding some starting wallet money for testing
      },
      { 
        name: 'Amit Sharma', 
        email: 'amit@example.com', 
        phone: '9876543210', 
        upiId: 'amit123@xtpay', 
        password, 
        mpin, 
        balance: 5000, 
        wallet: 200 
      },
      { 
        name: 'Priya Singh', 
        email: 'priya@example.com', 
        phone: '9876543211', 
        upiId: 'priya456@xtpay', 
        password, 
        mpin, 
        balance: 3000, 
        wallet: 100 
      },
      { 
        name: 'Rahul Verma', 
        email: 'rahul@example.com', 
        phone: '9876543212', 
        upiId: 'rahul789@xtpay', 
        password, 
        mpin, 
        balance: 1500, 
        wallet: 50 
      },
      { 
        name: 'Neha Gupta', 
        email: 'neha@example.com', 
        phone: '9876543213', 
        upiId: 'neha012@xtpay', 
        password, 
        mpin, 
        balance: 8000, 
        wallet: 1000 
      }
    ];

    await User.insertMany(usersToCreate);

    // SERVICES
await Service.insertMany([
  {
    title: 'Recharge',
    icon: 'mobile',
    route: '/recharge',
    order: 1,
  },
  {
    title: 'Electricity',
    icon: 'bolt',
    route: '/electricity',
    order: 2,
  },
  {
    title: 'Gas Bill',
    icon: 'flame',
    route: '/gas',
    order: 3,
  },
  {
    title: 'Water Bill',
    icon: 'droplet',
    route: '/water',
    order: 4,
  },
  {
    title: 'Cable TV',
    icon: 'tv',
    route: '/cable',
    order: 5,
  },
  {
    title: 'Data Cards',
    icon: 'sim',
    route: '/data-cards',
    order: 6,
  },
  {
    title: 'DTH',
    icon: 'satellite',
    route: '/dth',
    order: 7,
  },
]);

// QUICK ACTIONS
await QuickAction.insertMany([
  {
    title: 'Pay',
    icon: 'send',
    route: '/pay',
    order: 1,
  },
  {
    title: 'Receive',
    icon: 'download',
    route: '/receive',
    order: 2,
  },
  {
    title: 'History',
    icon: 'history',
    route: '/history',
    order: 3,
  },
  {
    title: 'Offers',
    icon: 'offer',
    route: '/offers',
    order: 4,
  },
]);

// OFFERS
await Offer.insertMany([
  {
    title: 'FASTag - Coming Soon',
    subtitle:
      'Link your vehicle & pay tolls automatically',
    image:
      'https://dummyimage.com/600x200/7c3aed/ffffff',
    buttonText: 'Notify Me',
    route: '/fastag',
    order: 1,
  },
]);


    console.log('\n' + '='.repeat(40));
    console.log('✨ XtPay SEEDING COMPLETE ✨');
    console.log('='.repeat(40));
    console.log('Test Password : password123');
    console.log('Test MPIN     : 1234');
    console.log('Standard Suffix: @xtpay');
    console.log('Logic Applied : Separate Balance & Wallet');
    console.log('='.repeat(40) + '\n');
    
    process.exit();
  } catch (error) {
    console.error(`❌ Seeding Error: ${error.message}`);
    process.exit(1);
  }
};

seedUsers();