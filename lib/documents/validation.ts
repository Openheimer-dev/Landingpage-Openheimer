export const maxDocumentBytes=2*1024*1024;
export function documentMime(filename:string,content:Buffer){
 if(!content.length||content.length>maxDocumentBytes)throw new Error('Arquivo acima do limite.');
 if(content.subarray(0,5).toString()==='%PDF-'&&filename.toLowerCase().endsWith('.pdf')){
   const source=content.toString('latin1').replace(/#([0-9a-f]{2})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
   if(/\/(JavaScript|JS|OpenAction|AA|Launch|EmbeddedFile|RichMedia)\b/.test(source))throw new Error('PDF com conteúdo ativo não permitido.');
   return 'application/pdf';
 }
 if(content.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&filename.toLowerCase().endsWith('.png'))return 'image/png';
 if(content[0]===255&&content[1]===216&&content[2]===255&&/\.jpe?g$/i.test(filename))return 'image/jpeg';
 throw new Error('Use PDF, PNG ou JPEG.');
}
