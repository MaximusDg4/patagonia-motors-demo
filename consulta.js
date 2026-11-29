import { consultationTemplate } from './consulta-template.js';
import { vehicleName, reference, consultationMessage } from './detalle-modelo.js';
import { toast } from './ui.js';

const today = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export function setupConsultations(source) {
  if (!document.querySelector('#consult-dialog')) document.body.insertAdjacentHTML('beforeend', consultationTemplate);
  const resolve = trigger => { const value = typeof source === 'function' ? source(trigger) : source; return (Array.isArray(value) ? value : [value]).filter(Boolean); };
  let vehicles = [];
  const describe = () => vehicles.map(vehicle => vehicleName(vehicle) + ' · ' + reference(vehicle)).join(' / ');
  const message = reason => vehicles.length === 1 ? consultationMessage(vehicles[0], reason) : 'Hola, quisiera recibir asesoramiento sobre los vehículos que estuve comparando: ' + describe() + '. Motivo: ' + reason + '.';
  const dialog=document.querySelector('#consult-dialog'),form=dialog.querySelector('form');
  const messageDialog=document.querySelector('#message-dialog');
  const reason=form.elements.motivo,visitFields=form.querySelector('#visit-fields');
  form.elements.fecha.min = today();
  const toggleVisit=()=>{const visit=reason.value==='visita';visitFields.hidden=!visit;visitFields.disabled=!visit;form.elements.fecha.required=visit;form.elements.horario.required=visit;};
  reason.onchange=toggleVisit;
  function clearErrors(){form.querySelectorAll('.field-error').forEach(el=>el.textContent='');form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));}
  function open(reasonValue='información', trigger) {
    vehicles = resolve(trigger); if (!vehicles.length) { toast('Elegí una unidad publicada para consultar.'); return; }
    form.reset(); clearErrors();
    form.elements.vehiculo.value=describe();
    form.elements.vehiculoId.value=vehicles.map(v=>v.id).join(',');
    reason.value=reasonValue;
    form.elements.mensaje.value=message(reasonValue);
    form.hidden=false;dialog.querySelector('#consult-result').hidden=true;
    toggleVisit();dialog.showModal();document.body.classList.add('detail-modal-open');form.elements.nombre.focus();
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-consult]');
    if(button)open(button.dataset.consult,button);
    if(e.target.closest('[data-whatsapp]')){
      vehicles=resolve(e.target.closest('[data-whatsapp]'));if(!vehicles.length)return;
      messageDialog.querySelector('#message-preview').value=message('información');
      messageDialog.showModal();document.body.classList.add('detail-modal-open');
    }
  });
  form.noValidate=true;
  form.addEventListener('submit',e=>{
    e.preventDefault();clearErrors();let first=null;
    const errors={};
    if(form.elements.nombre.value.trim().length<3)errors.nombre='Ingresá nombre y apellido (al menos 3 caracteres).';
    if(!form.elements.email.value.trim()||!form.elements.email.validity.valid)errors.email='Ingresá un correo electrónico válido.';
    const digits=form.elements.telefono.value.replace(/\D/g,'');
    if(digits.length<8||digits.length>15)errors.telefono='Ingresá un teléfono de entre 8 y 15 dígitos.';
    if(!reason.value)errors.motivo='Elegí un motivo de consulta.';
    if(form.elements.mensaje.value.trim().length<10)errors.mensaje='Escribí un mensaje de al menos 10 caracteres.';
    if(reason.value==='visita'){
      if(!form.elements.fecha.value||!form.elements.fecha.validity.valid||form.elements.fecha.value<today())errors.fecha='Elegí una fecha de hoy en adelante. No confirma disponibilidad.';
      if(!form.elements.horario.value||!form.elements.horario.validity.valid)errors.horario='Elegí un horario preferido.';
    }
    for(const[key,text]of Object.entries(errors)){
      const input=form.elements[key];input.setAttribute('aria-invalid','true');form.querySelector(`#error-${key}`).textContent=text;if(!first)first=input;
    }
    if(first){first.focus();return;}
    form.reset();toggleVisit();form.hidden=true;
    const result=dialog.querySelector('#consult-result');result.hidden=false;result.focus();
  });
  for(const modal of[dialog,messageDialog]){
    modal.querySelector('[data-close-dialog]').onclick=()=>modal.close();
    modal.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();modal.close();}});
    modal.addEventListener('close',()=>{document.body.classList.remove('detail-modal-open');if(modal===dialog){form.reset();clearErrors();}else modal.querySelector('textarea').value='';});
    modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
  }
  messageDialog.querySelector('#copy-message').onclick=async()=>{
    try{await navigator.clipboard.writeText(messageDialog.querySelector('#message-preview').value);toast('Mensaje copiado. No se envió a ningún destinatario.');}
    catch{const area=messageDialog.querySelector('#message-preview');area.focus();area.select();toast('No se pudo copiar automáticamente. Seleccioná el texto y copialo manualmente.');}
  };
}
