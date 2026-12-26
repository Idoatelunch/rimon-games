// Private
function crazy_callback(event, args) {
    gmCallback.game_callback(event, args);  
}

function adStarted() {
    console.log("CrazyGamesSDK: ad started");
    crazy_callback("crazy.break.started");
}

function adError() {
    console.log("CrazyGamesSDK: ad error");
    crazy_callback("crazy.break.error");
}

function adFinished() {
    console.log("CrazyGamesSDK: ad finished");
    crazy_callback("crazy.break.finished");
}

function installListeners() {
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.addEventListener('adStarted', adStarted);
    crazysdk.addEventListener('adError', adError);
    crazysdk.addEventListener('adFinished', adFinished);
}

function removeListeners() {
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.removeEventListener('adStarted', this.adStarted);
    crazysdk.removeEventListener('adError', this.adError);
    crazysdk.removeEventListener('adFinished', this.adFinished);
}

// Public
function crazy_init() {
    console.log("CrazyGamesSDK: init");
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.init();
    installListeners();
}

function crazy_gameplay_start() {
    console.log("CrazyGamesSDK: gameplay start");
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.gameplayStart();
}

function crazy_gameplay_stop() {
    console.log("CrazyGamesSDK: gameplay stop");
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.gameplayStop();
}

function crazy_happy() {
    console.log("CrazyGamesSDK: happytime");
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.happytime();
}

function crazy_game_finished() {
    removeListeners();
}

function crazy_break(tag) {
    console.log("CrazyGamesSDK: ad break");
    const crazysdk = window.CrazyGames.CrazySDK.getInstance();
    crazysdk.requestAd('midgame');
}
