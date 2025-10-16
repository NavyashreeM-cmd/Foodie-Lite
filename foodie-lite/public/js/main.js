// This file provides basic client helpers used by pages.
// It expects a global api(url, opts) function. If not using modules, place the fetch helper here.

async function GET_RESTAURANTS(){
  const res = await api('/api/restaurants');
  return res;
}

async function GET_MENU_BY_RESTAURANT(rid){
  const res = await api('/api/menu/by-restaurant/'+rid);
  return res;
}

// Basic DOM helpers used in menu.html and index.html
window.app = { GET_RESTAURANTS, GET_MENU_BY_RESTAURANT };
