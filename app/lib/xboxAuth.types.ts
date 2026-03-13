export type oauthTokenResponse = {
    token_type: string;
    expires_in: number;
    scope: string;
    access_token: string;
    refresh_token: string;
    user_id: string;
}

export type xboxLiveAuthResponse = {
    IssueInstant: string;
    NotAfter: string;
    Token: string;
    DisplayClaims: {
        xui: Array<{
            uhs: string;
        }>
    }
}

export type xstsAuthResponse = {
    IssueInstant: string;
    NotAfter: string;
    Token: string;
    DisplayClaims: {
        xui: Array<{
            gtg: string;
            xid: string;
            uhs: string;
            usr: string;
            utr: string;
            prv: string;
            agg: string;
            ugc: string;
        }>
    }
}

export type xboxProfileResponse = {
    profileUsers: Array<{
        id: string;
        hostId: string;
        settings: Array<{
            id: string;
            vaule: string;
        }>;
        isSponsoredUser: boolean;
    }>
}
