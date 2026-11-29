export const questions=[
 ['¿Cómo puedo explorar una compra?','Revisá el catálogo, compará vehículos y probá una consulta. Las publicaciones son ficticias y no constituyen una oferta comercial.'],
 ['¿La disponibilidad está confirmada?','Los estados pertenecen a un catálogo de demostración. En una operación real, una agencia tendría que confirmar la disponibilidad.'],
 ['¿Cómo funciona la financiación?','El simulador permite modificar anticipo, plazo y una tasa ficticia. No es una oferta crediticia ni implica aprobación; excluye impuestos, seguros y gastos.'],
 ['¿Puedo entregar mi usado en permuta?','Podés explorar un escenario con un valor estimado por vos. La aceptación y la valoración real requieren revisión y acuerdo comercial.'],
 ['¿Puedo ofrecer mi vehículo para vender?','La página Vendé tu auto permite probar un formulario por pasos. No se envía una propuesta ni se garantiza una compra.'],
 ['¿La solicitud de tasación determina un precio?','No. El precio pretendido es manual y opcional; no calculamos valores de mercado ni realizamos tasaciones oficiales.'],
 ['¿Puedo coordinar una visita?','Podés simular una preferencia de fecha y horario. No se consulta una agenda ni se reserva una visita real.'],
 ['¿Cuáles son los medios de contacto?','Los datos son demostrativos. El formulario y la vista previa de WhatsApp permiten probar la experiencia sin enviar mensajes ni correos.']
];
export function setupFAQ(){
 for(const [index,root]of [...document.querySelectorAll('[data-common-faq]')].entries()){
  root.innerHTML=questions.map(([q,a],i)=>`<details><summary id="faq-${index}-${i}">${q}</summary><div role="region" aria-labelledby="faq-${index}-${i}"><p>${a}</p></div></details>`).join('');
  root.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')e.target.querySelector('summary').setAttribute('aria-expanded',String(e.target.open));},true);
  root.querySelectorAll('summary').forEach(s=>s.setAttribute('aria-expanded','false'));
 }
}
