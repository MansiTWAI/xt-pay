const axios = require('axios');

/**
 * SEND OTP
 */
const sendOTP = async (phone) => {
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
    return { type: 'error', message: `OTP Send Failed: ${msg91Error}` };
  }
};

/**
 * VERIFY OTP
 */
const verifyOTP = async (phone, otp) => {
  // 1. FORCE CONVERT TO STRING (Critical: Prevent numeric mismatch)
  const otpStr = otp.toString();

  try {
    const response = await axios.get(
      'https://api.msg91.com/api/v5/otp/verify',
      {
        params: {
          mobile: `91${phone}`,
          otp: otpStr,
          authkey: process.env.MSG91_AUTH_KEY,
          otp_length: 4,
        }
      }
    );

    // MSG91 returns { message: "...", type: "success" }
    return response.data;

  } catch (error) {
    // Check if MSG91 specifically returned "OTP not match"
    const msg91Error = error.response?.data?.message || "Invalid OTP";
    console.error("MSG91_VERIFY_FAILURE:", msg91Error);
    
    return {
      type: 'error',
      message: msg91Error
    };
  }
};

module.exports = { sendOTP, verifyOTP };