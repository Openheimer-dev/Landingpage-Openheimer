const {spawn}=require('node:child_process'),net=require('node:net');
(async()=>{const probe=net.createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{detached:true,stdio:['ignore','pipe','pipe']});let startup='';server.stdout.on('data',d=>startup+=d.toString());server.stderr.on('data',()=>{});
try{const deadline=Date.now()+15000;while(!startup.includes('Ready')){if(server.exitCode!==null)throw new Error('Test server exited');if(Date.now()>deadline)throw new Error('Test server startup timeout');await new Promise(resolve=>setTimeout(resolve,100));}
const result=spawn(process.execPath,['scripts/test_automation_http.cjs'],{stdio:'inherit',env:{...process.env,TEST_BASE_URL:`http://127.0.0.1:${port}`}});const code=await new Promise(resolve=>result.on('exit',resolve));if(code!==0)throw new Error('HTTP verification failed');
}finally{try{process.kill(-server.pid,'SIGTERM');}catch{} }
})().catch(error=>{console.error(error);process.exitCode=1;});
