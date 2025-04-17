import requests
    from "../request";

// 收货地址列表
export const getAddress = () => {
    return requests.get("/recipient-address/query");
};
