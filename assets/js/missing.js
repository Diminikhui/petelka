if(document.documentElement.lang==='en'){
    document.title='A runaway yarn ball · Petelka';
    document.body.replaceChildren(document.querySelector('#english').content.cloneNode(true));
  }