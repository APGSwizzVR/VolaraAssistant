const timestamp = () => new Date().toISOString();

function info(message) {
    console.log(`[${timestamp()}] [INFO] ${message}`);
}

function success(message) {
    console.log(`[${timestamp()}] [SUCCESS] ${message}`);
}

function warn(message) {
    console.warn(`[${timestamp()}] [WARN] ${message}`);
}

function error(message, errorObject = null) {
    console.error(`[${timestamp()}] [ERROR] ${message}`);

    if (errorObject) {
        console.error(errorObject);
    }
}

module.exports = {
    info,
    success,
    warn,
    error
};