import type { oauthTokenResponse, xboxLiveAuthResponse, xboxProfileResponse, xstsAuthResponse } from "./xboxAuth.types";

export function getXboxAuthUrl({clientId, redirectUri}: {clientId: string, redirectUri: string}) {
    return `https://login.live.com/oauth20_authorize.srf?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&scope=XboxLive.signin%20XboxLive.offline_access`;
}


export class XboxAuth {
    clientId: string;
    redirectUri: string;
    clientSecret: string;

    constructor(clientId: string, redirectUri: string, clientSecret: string) {
        this.clientId = clientId;
        this.redirectUri = redirectUri;
        this.clientSecret = clientSecret;
    }

    async getOauthToken(code: string) {
        const res = await fetch("https://login.live.com/oauth20_token.srf",{
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: `client_id=${this.clientId}&code=${code}&client_secret=${this.clientSecret}&grant_type=authorization_code&redirect_uri=${encodeURIComponent(this.redirectUri)}`
        });
        return await res.json() as oauthTokenResponse;
    }

    async getXboxLiveToken(accessToken: string) {
        const res = await fetch("https://user.auth.xboxlive.com/user/authenticate", {
            method: "POST",
            body: JSON.stringify({
                "Properties": {
                    "AuthMethod": "RPS",
                    "SiteName": "user.auth.xboxlive.com",
                    "RpsTicket": `d=${accessToken}`
                },
                "RelyingParty": "http://auth.xboxlive.com",
                "TokenType": "JWT"
            })
        });
        return await res.json() as xboxLiveAuthResponse;
    }

    async getXstsToken(userToken: string) {
        const resXsts = await fetch("https://xsts.auth.xboxlive.com/xsts/authorize", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                "Properties": {
                    "SandboxId": "RETAIL",
                    "UserTokens": [userToken]
                },
                "RelyingParty": "http://xboxlive.com",
                "TokenType": "JWT"
            })
        });
        return await resXsts.json() as xstsAuthResponse;
    }

    async getXboxProfile(xstsToken: string, uhs: string, settings: string[] = ["Gamertag"]) {
        const res = await fetch(`https://profile.xboxlive.com/users/me/profile/settings?settings=${settings.join(',')}`, {
            method: "GET",
            headers: {
                "Authorization": `XBL3.0 x=${uhs};${xstsToken}`,
                "x-xbl-contract-version": "2",
                "Accept": "application/json"
            },

        });
        return await res.json() as xboxProfileResponse;
    }

    async xboxLogin(code: string) {
        const oauthToken = await this.getOauthToken(code);
        const xboxLiveToken = await this.getXboxLiveToken(oauthToken.access_token);
        const xstsToken = await this.getXstsToken(xboxLiveToken.Token);
        return { oauthToken, xboxLiveToken, xstsToken };
    }

}