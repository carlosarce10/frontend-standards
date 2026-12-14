// El envoltorio de axios: el único sitio que puede importarlo.
import axios from 'axios';

export const http = axios.create({ baseURL: '/api' });
