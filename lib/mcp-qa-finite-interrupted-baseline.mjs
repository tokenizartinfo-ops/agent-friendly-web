// A retired pointer is evidence only. Callers verify the entire record hash
// before testing this exact match. Never return a target for a new operation.
const rows=new Map([
 [7637408306,Object.freeze({
  deployment:'7b5a3683-eb21-4f6c-95d4-639570595362',
  Backup:'fd472b6e9041f65ef5a174b82e31fa92f20870e459420b5c3cfa84fc2b36ac50',
  Send:'efe6e40450393f0a0efc3398cb45a7790ad2ff4d32620d4dabed203718d13b6a',
  Receipt:'f38eac18c0479d26e6b2d58c98304f9587a503b812fff3961a3c201e06d6c797',
  Plan:'998fd1f86a77f193710a6a8150fe7350bc6e34f84cf4f4fe76384a1c6760c567'
 })],
 [8234673495,Object.freeze({
  deployment:'eb0592fa-1b43-4e66-a2d7-cc456e7e0c69',
  Backup:'b10ab48875d289dc51eca65276c0cdba78f02b28c20060c1604588a00da7a90f',
  Send:'d814b5ee9aa1a96bb3363ddde6283cf55c7efc749b55ccdc0aac2b72d5037675',
  Receipt:'4e54f06993ad7d19d2f00d121b7949b97aafe48aaeda8422dea360d35bd94b27',
  Plan:'a8160aa534fdb1d9f93da20ef97b0793778c6da0921d4be41a169333d3919d35'
 })]
]);
export function matchesInterruptedBaseline(kind,record){
 if(!['Backup','Send','Receipt','Plan'].includes(kind)||
    record.baselineVersionId!=='2607abae-cec3-4e35-89eb-8b8572262b54')return false;
 for(const [commandId,row] of rows){
  if(record.baselineDeploymentId===row.deployment&&record.recordHash===row[kind]&&
     (kind!=='Plan'||record.commandId===commandId))return true;
 }
 return false;
}
