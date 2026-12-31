const localizedError=document.getElementById('error-'+document.documentElement.lang);
if(localizedError){
  document.title=localizedError.dataset.title;
  document.querySelector('meta[name=description]').content=localizedError.dataset.desc;
  document.body.replaceChildren(localizedError.content.cloneNode(true));
}
