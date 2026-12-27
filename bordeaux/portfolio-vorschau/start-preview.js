// Render existing home samples as native audio, using the shared player enhancement.
(() => {
  const list = document.querySelector('#sample-list');
  window.siteContent.samples.forEach((sample, index) => {
    const row = document.createElement('article'); row.className='sample';
    const number = document.createElement('span');number.className='sample-number';number.textContent=String(index+1).padStart(2,'0');
    const copy=document.createElement('div');copy.className='sample-copy';
    const title=document.createElement('h3');title.textContent=sample.title;
    const description=document.createElement('p');description.textContent=sample.description;copy.append(title,description);
    const player=document.createElement('div');player.className='player';
    const figure=document.createElement('figure');figure.className='wp-block-audio';
    const audio=document.createElement('audio');audio.controls=true;audio.preload='none';audio.src='../../'+sample.src;audio.setAttribute('aria-label',sample.title);
    figure.append(audio);player.append(figure);row.append(number,copy,player);list.append(row);
  });
})();
