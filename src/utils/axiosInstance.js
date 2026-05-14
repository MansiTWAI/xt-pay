const axios = require("axios");

const axiosInstance = axios.create({

  baseURL:
    process.env.BILL_API_BASE_URL,

  timeout: 15000,

  headers: {
    "Content-Type":
      "application/json",

    Authorization:
      `Bearer ${process.env.BILL_API_TOKEN}`,
  },
});

module.exports = axiosInstance;