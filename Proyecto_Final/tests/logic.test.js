import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanText, getNextCelebration, filterFestivals, getUniqueCities, paginate } from '../js/utils/festivals.js';
import { fetchFestivalPage, searchFestivals } from '../js/services/api.js';
import { readFileSync, existsSync } from 'node:fs';

test('normalizes whitespace and handles absent values', () => {
    assert.equal(cleanText('Diciembre '), 'Diciembre');
    assert.equal(cleanText(null), '');
});
test('estimated year rolls over and rejects unknown months', () => {
    const now = new Date(2026, 11, 16);
    assert.deepEqual(getNextCelebration('Enero', now), {year: 2027, isThisMonth: false});
    assert.deepEqual(getNextCelebration('Diciembre ', now), {year: 2026, isThisMonth: true});
    assert.equal(getNextCelebration('?', now), null);
});
test('page boundaries and empty results', () => {
    const items = Array.from({length:160}, (_,i)=>i+1);
    assert.deepEqual(paginate(items, 14, 12), {items:[157,158,159,160],totalPages:14,totalRecords:160});
    assert.deepEqual(paginate([], 1, 12), {items:[],totalPages:1,totalRecords:0});
});
test('filters by month and city and deduplicates cities', () => {
    const items = [{id:1,month:'Diciembre ',cityId:1,city:{name:'Ciudad A'}},{id:2,month:'Enero',cityId:1,city:{name:'Ciudad A'}},{id:3,month:'Diciembre',cityId:2,city:{name:'Ciudad B'}}];
    assert.deepEqual(filterFestivals(items,{month:'Diciembre',cityId:'1'}).map(x=>x.id),[1]);
    assert.equal(getUniqueCities(items).length,2);
});
test('GET requests contain server pagination and encoded search', async () => {
    const savedFetch=globalThis.fetch;
    const calls=[];
    globalThis.fetch=async (url,opts)=>{calls.push([url,opts.method]);return {ok:true,json:async()=>({data:[]})};};
    try {
        await fetchFestivalPage(14,12);
        await searchFestivals('año nuevo');
        assert.deepEqual(calls,[['https://api-colombia.com/api/v1/TraditionalFairAndFestival/pagedList?Page=14&PageSize=12','GET'],['https://api-colombia.com/api/v1/TraditionalFairAndFestival/search/a%C3%B1o%20nuevo','GET']]);
    } finally { globalThis.fetch=savedFetch; }
});
test('image catalog has credited local photographs, 19 featured, and valid paths', () => {
    const catalog=JSON.parse(readFileSync(new URL('../assets/data/festival-images.json',import.meta.url),'utf8'));
    assert.ok(Object.keys(catalog.festivals).length>=19);
    assert.equal(Object.values(catalog.festivals).filter(image=>image.featured).length,19);
    for (const image of [catalog.generic,...Object.values(catalog.festivals)]) {
        assert.ok(existsSync(new URL('../'+image.path,import.meta.url)));
        if (!image.isGeneric) assert.ok(image.author && image.source && image.license);
    }
});
