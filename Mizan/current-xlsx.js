/* Dependency-free, offline SpreadsheetML workbook with uncompressed ZIP. */
(function(root,factory){const make=factory();if(typeof module==='object'&&module.exports)module.exports=make;else root.MizanLedgerWorkbook=make;})(globalThis,function(){
  'use strict';
  const enc=new TextEncoder();
  const e=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
  function crc32(bytes){let c=-1;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^-1)>>>0;}
  const types='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const ss='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
  const sheet='xl/worksheets/sheet1.xml';
  function zip(files){
    const local=[],central=[];let pos=0,total=0;
    for(const [name,xml] of files){
      const n=enc.encode(name),b=enc.encode(xml),crc=crc32(b);
      const h=new Uint8Array(30+n.length),d=new DataView(h.buffer);
      d.setUint32(0,0x04034b50,true);d.setUint16(4,20,true);d.setUint16(12,33,true);
      d.setUint32(14,crc,true);d.setUint32(18,b.length,true);d.setUint32(22,b.length,true);d.setUint16(26,n.length,true);h.set(n,30);
      const ch=new Uint8Array(46+n.length),cd=new DataView(ch.buffer);
      cd.setUint32(0,0x02014b50,true);cd.setUint16(4,20,true);cd.setUint16(6,20,true);cd.setUint16(14,33,true);
      cd.setUint32(16,crc,true);cd.setUint32(20,b.length,true);cd.setUint32(24,b.length,true);cd.setUint16(28,n.length,true);cd.setUint32(42,pos,true);ch.set(n,46);
      local.push(h,b);central.push(ch);pos+=h.length+b.length;total+=ch.length;
    }
    const end=new Uint8Array(22),ed=new DataView(end.buffer);ed.setUint32(0,0x06054b50,true);
    ed.setUint16(8,files.length,true);ed.setUint16(10,files.length,true);ed.setUint32(12,total,true);ed.setUint32(16,pos,true);
    return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  function col(i){let s='';for(i++;i;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;}
  function workbook(rows,boldRows=[]){
    const bold=new Set(boldRows);
    const xmlRows=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
      if(v===null||v===undefined)return '';
      const r=col(j)+(i+1);
      if(v&&typeof v==='object'&&typeof v.amount==='string'&&/^-?\d+\.\d\d$/.test(v.amount))return '<c r="'+r+'" s="'+(bold.has(i)?3:1)+'"><v>'+v.amount+'</v></c>';
      return '<c r="'+r+'" t="inlineStr"'+(bold.has(i)?' s="2"':'')+'><is><t xml:space="preserve">'+e(v)+'</t></is></c>';
    }).join('')+'</row>').join('');
    return zip([
      ['[Content_Types].xml',types+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/'+sheet+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels',types+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml',types+'<workbook xmlns="'+ss+'" xmlns:r="'+rel+'"><sheets><sheet name="كشف الحساب" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels',types+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml',types+'<styleSheet xmlns="'+ss+'"><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="4" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      [sheet,types+'<worksheet xmlns="'+ss+'"><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><cols><col min="1" max="1" width="21" customWidth="1"/><col min="2" max="2" width="21" customWidth="1"/><col min="3" max="3" width="24" customWidth="1"/><col min="4" max="4" width="59" customWidth="1"/><col min="5" max="8" width="20" customWidth="1"/></cols><sheetData>'+xmlRows+'</sheetData></worksheet>']
    ]);
  }
  return workbook;
});
