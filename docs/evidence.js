/* Convert one explicitly supplied record. No authentication, file resolution or network. */
(function (root, build) {
  const api = build();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MethodForkEvidence = api;
})(globalThis, function () {
  'use strict';
  const norm = t => typeof t === 'string' ? t.normalize('NFC').replace(/\s+/gu,' ').trim() : '';
  const fail = s => { throw Error(s); };
  function identifier(s) {
    const id=norm(s).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,'').toLowerCase();
    if(id && !/^10\.[0-9]{4,9}\/[^\s"<>\\]{1,400}$/i.test(id)) fail('Invalid DOI.');
    return id;
  }
  function credit(record) {
    const authors=record.creators ?? record.author ?? record.authors;
    if (typeof authors==='string') {
      const line=norm(authors);
      if (line.length<=100) return line;
      const name=line.split(/;|\s+and\s+|，|,/)[0];
      return name.length<=92 ? name+' et al.' : '';
    }
    if (!Array.isArray(authors)) return '';
    const names=authors.flatMap(a=>{
      if (!a) return [];
      if (typeof a==='string') return [norm(a)];
      if (a.creatorType && a.creatorType!=='author') return [];
      return [norm(a.literal || a.name || [a.given || a.firstName,a.family || a.lastName].filter(Boolean).join(' '))];
    }).filter(Boolean);
    return (names.length>2 || names.join(', ').length>100) ? (names[0]+' et al.') : names.join(', ');
  }

  function capture(record, quote, locator='') {
    if (Array.isArray(record)) {
      if (record.length!==1) fail('Select one document at a time.');
      record=record[0];
    }
    if (!record || typeof record!=='object') fail('Expected one document.');
    const r = record.data && typeof record.data==='object' ? record.data : record;
    const work=norm(r.title);
    const author=credit(r);
    if (!work || work.length>200 || !author || author.length>100) fail('Provide a short title and author attribution.');
    if (r.parse_status && ['pending','parsing','failed','error'].includes(String(r.parse_status).toLowerCase()))
      fail('Source text is not ready.');
    const doi=identifier(r.doi || r.DOI);
    const needle=norm(quote);
    if (needle.length<8 || needle.length>360) fail('Provide a short, specific quote (8–360 characters).');
    for(const field of ['full_md','text','passage','abstractNote','abstract']) {
      if (typeof r[field]!=='string') continue;
      if (r[field].length>250000) fail('Supply a selected section of up to 250,000 characters.');
      const text=norm(r[field]);
      const offset=text.indexOf(needle);
      if (offset<0) continue;
      const at=norm(locator);
      if (text.indexOf(needle,offset+1)!==-1 && !at) fail('Repeated quote. Add a section or page locator.');
      if (at.length>150) fail('Shorten the locator.');
      const location=[at,field+' @ '+offset].filter(Boolean).join(' · ');
      const link=doi ? 'https://doi.org/'+encodeURIComponent(doi).replace(/%2F/g,'/').replace(/'/g,'%27') : '';
      // Allowlist. Omit original record, paths, keys, notes, tags and all surrounding text.
      return {author,work,url:link,locator:location,quote:needle};
    }
    fail('No matching passage. Metadata alone cannot support a quote.');
  }
  return {capture,identifier};
});
