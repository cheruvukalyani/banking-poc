import axios from "axios";

const SYSTEM1_BASE_URL = "http://localhost:8081";
const SYSTEM2_BASE_URL = "http://localhost:8082";

export const apiSystem1 = axios.create({
  baseURL: SYSTEM1_BASE_URL,
});

export const apiSystem2 = axios.create({
  baseURL: SYSTEM2_BASE_URL,
});
