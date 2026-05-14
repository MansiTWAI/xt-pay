const BillPayment = require(
  "../models/BillPayment"
);

const providerService = require(
  "./providerService"
);

const generateTxnId = require(
  "../utils/generateTxnId"
);


// ============================================
// GET BILL CATEGORIES
// ============================================

const getCategories = async () => {
  try {

    const categories =
      await providerService.getCategories();

    return categories;

  } catch (error) {

    console.log(
      "Get Categories Error:",
      error.message
    );

    throw new Error(
      error.message ||
      "Failed to fetch categories"
    );
  }
};


// ============================================
// GET OPERATORS
// ============================================

const getOperators = async (
  category
) => {

  try {

    if (!category) {
      throw new Error(
        "Category is required"
      );
    }

    const operators =
      await providerService.getOperators(
        category
      );

    return operators;

  } catch (error) {

    console.log(
      "Get Operators Error:",
      error.message
    );

    throw new Error(
      error.message ||
      "Failed to fetch operators"
    );
  }
};


// ============================================
// FETCH BILL DETAILS
// ============================================

const fetchBillDetails = async (
  payload
) => {

  try {

    const {
      category,
      operatorCode,
      customerNumber,
    } = payload;

    // VALIDATION
    if (
      !category ||
      !operatorCode ||
      !customerNumber
    ) {
      throw new Error(
        "All fields are required"
      );
    }

    const response =
      await providerService.fetchBill({
        category,
        operatorCode,
        customerNumber,
      });

    return response;

  } catch (error) {

    console.log(
      "Fetch Bill Error:",
      error.message
    );

    throw new Error(
      error.message ||
      "Failed to fetch bill"
    );
  }
};


// ============================================
// PROCESS BILL PAYMENT
// ============================================

const processBillPayment = async (
  userId,
  payload
) => {

  try {

    const {
      category,
      operatorName,
      operatorCode,
      customerNumber,
      amount,
    } = payload;

    // VALIDATION
    if (
      !category ||
      !operatorName ||
      !operatorCode ||
      !customerNumber ||
      !amount
    ) {
      throw new Error(
        "All fields are required"
      );
    }

    // GENERATE INTERNAL TXN ID
    const transactionId =
      generateTxnId();

    // PROVIDER API CALL
    const providerResponse =
      await providerService.payBill({
        category,
        operatorCode,
        customerNumber,
        amount,
        transactionId,
      });

    // SAVE TRANSACTION
    const payment =
      await BillPayment.create({

        user: userId,

        category,

        operatorName,

        operatorCode,

        customerNumber,

        customerName:
          providerResponse.customerName ||
          "",

        amount,

        transactionId,

        providerTransactionId:
          providerResponse.providerTxnId ||
          "",

        status:
          providerResponse.status ||
          "pending",

        message:
          providerResponse.message ||
          "",

        providerResponse,
      });

    return payment;

  } catch (error) {

    console.log(
      "Bill Payment Error:",
      error.message
    );

    throw new Error(
      error.message ||
      "Bill payment failed"
    );
  }
};


// ============================================
// GET TRANSACTION HISTORY
// ============================================

const getTransactionHistory =
  async (userId) => {

    try {

      const history =
        await BillPayment.find({
          user: userId,
        })
          .sort({
            createdAt: -1,
          });

      return history;

    } catch (error) {

      console.log(
        "History Error:",
        error.message
      );

      throw new Error(
        error.message ||
        "Failed to fetch history"
      );
    }
  };


// ============================================
// EXPORTS
// ============================================

module.exports = {
  getCategories,
  getOperators,
  fetchBillDetails,
  processBillPayment,
  getTransactionHistory,
};