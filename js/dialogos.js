let confirmation;
export function accessibleDialog(dialog) {
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}});
  dialog.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.body.classList.remove('detail-modal-open');});
}
export function openDialog(dialog){dialog.showModal();document.body.classList.add('detail-modal-open');}
export async function confirmAction(title,message,label='Confirmar') {
  if(!confirmation){
    confirmation=document.createElement('dialog');confirmation.id='confirm-action';confirmation.className='detail-dialog';confirmation.setAttribute('aria-labelledby','confirm-title');
    confirmation.innerHTML='<h2 id="confirm-title"></h2><p id="confirm-message"></p><div class="actions"><button class="button black" id="confirm-cancel">Cancelar</button><button class="button" id="confirm-accept"></button></div>';
    document.body.append(confirmation);accessibleDialog(confirmation);
    confirmation.querySelector('#confirm-cancel').onclick=()=>confirmation.close('cancel');
    confirmation.querySelector('#confirm-accept').onclick=()=>confirmation.close('accept');
  }
  confirmation.querySelector('h2').textContent=title;confirmation.querySelector('p').textContent=message;confirmation.querySelector('#confirm-accept').textContent=label;
  confirmation.returnValue='';openDialog(confirmation);confirmation.querySelector('#confirm-cancel').focus();
  return new Promise(resolve=>confirmation.addEventListener('close',()=>resolve(confirmation.returnValue==='accept'),{once:true}));
}
export async function shareURL({title,text,url}){
  const {toast}=await import('./ui.js');
  if(navigator.share){try{await navigator.share({title,text,url});toast('Comparación compartida.');return;}catch(error){if(error.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);toast('Enlace de comparación copiado.');}
  catch{
    let dialog=document.querySelector('#copy-link-dialog');
    if(!dialog){dialog=document.createElement('dialog');dialog.id='copy-link-dialog';dialog.className='detail-dialog';dialog.setAttribute('aria-labelledby','copy-link-title');dialog.innerHTML='<h2 id="copy-link-title">Copiá el enlace manualmente</h2><p>No se pudo acceder al portapapeles. Seleccioná el enlace y copialo.</p><label>Enlace<input readonly></label><p class="form-note">Los enlaces localhost funcionan únicamente en este equipo.</p><button class="button black">Cerrar</button>';document.body.append(dialog);accessibleDialog(dialog);dialog.querySelector('button').onclick=()=>dialog.close();}
    dialog.querySelector('input').value=url;openDialog(dialog);dialog.querySelector('input').focus();dialog.querySelector('input').select();
  }
}
