// ============================================
// MOCK BILL PROVIDER SERVICE
// ============================================


// GET CATEGORIES
const getCategories = async () => {

  return [
    {
      name: "mobile",
      displayName:
        "Mobile Recharge",
    },

    {
      name: "dth",
      displayName:
        "DTH Recharge",
    },

    {
      name: "electricity",
      displayName:
        "Electricity Bill",
    },

    {
      name: "water",
      displayName:
        "Water Bill",
    },

    {
      name: "gas",
      displayName:
        "Gas Bill",
    },
  ];
};


// GET OPERATORS
const getOperators = async (
  category
) => {

  const operators = {

    mobile: [
      {
        name: "Jio",
        code: "JIO",
      },

      {
        name: "Airtel",
        code: "AIRTEL",
      },

      {
        name: "Vi",
        code: "VI",
      },
    ],

    electricity: [
      {
        name: "UPPCL",
        code: "UPPCL",
      },

      {
        name: "Torrent Power",
        code: "TORRENT",
      },
    ],

    dth: [
      {
        name: "Tata Play",
        code: "TATAPLAY",
      },

      {
        name: "Airtel DTH",
        code: "AIRTELDTH",
      },
    ],
  };

  return operators[category] || [];
};


// FETCH BILL
const fetchBill = async (
  payload
) => {

  return {
    customerName:
      "Rahul Sharma",

    billAmount: 1250,

    dueDate:
      "2026-05-30",

    billNumber:
      "BILL789456",
  };
};


// PAY BILL
const payBill = async (
  payload
) => {

  return {
    status: "success",

    message:
      "Bill paid successfully",

    providerTxnId:
      `PRV${Date.now()}`,
  };
};


module.exports = {
  getCategories,
  getOperators,
  fetchBill,
  payBill,
};