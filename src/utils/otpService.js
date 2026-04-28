const axios = require('axios');

/**
 * SEND OTP
 */
const sendOTP = async (phone) => {
  // If in development mode, we don't actually need to call MSG91 
  // if we plan to use the static 6-digit bypass.
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEV] OTP request for ${phone}. Use 123456 to verify.`);
    return { type: "success", message: "Development Mode: SMS not sent. Use 123456" };
  }

  try {
    const response = await axios.post(
      'https://api.msg91.com/api/v5/otp',
      {
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: `91${phone}`,
        authkey: process.env.MSG91_AUTH_KEY,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    const msg91Error = error.response?.data?.message || error.message;
    console.error("MSG91_SEND_FAILURE:", msg91Error);
    throw new Error(`OTP Send Failed: ${msg91Error}`);
  }
};

/**
 * VERIFY OTP
 */
const verifyOTP = async (phone, otp) => {
  // ✅ 6-DIGIT STATIC BYPASS
  // This allows you to use '123456' in Postman without calling MSG91
  if (otp === '123456') {
    console.log(`[DEV] Static OTP bypass used for ${phone}`);
    return { type: 'success', message: 'Static OTP verified successfully' };
  }

  try {
    const response = await axios.get(
      'https://api.msg91.com/api/v5/otp/verify',
      {
        params: {
          mobile: `91${phone}`,
          otp: otp,
          authkey: process.env.MSG91_AUTH_KEY
        }
      }
    );

    // MSG91 returns { message: "...", type: "success" }
    return response.data;

  } catch (error) {
    const msg91Error = error.response?.data?.message || "Invalid OTP";
    console.error("MSG91_VERIFY_FAILURE:", msg91Error);
    
    return {
      type: 'error',
      message: msg91Error
    };
  }
};

module.exports = { sendOTP, verifyOTP };