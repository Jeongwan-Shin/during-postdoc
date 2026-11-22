/* RaPhy.pdf: Tables 2–6. All arrays are [1s, 2s, 3s, Avg.]. */
window.RAPHY_DATA={
 main:[
  {name:'Alpamayo 1',lines:['Alpamayo','1'],sensor:'4 cameras',color:'#9baab7',l2:[.088,.261,.527,.292],collision:[0,0,.045,.015],reason:0},
  {name:'Alpamayo 1.5',lines:['Alpamayo','1.5'],sensor:'4 cameras',color:'#9baab7',l2:[.091,.303,.653,.349],collision:[0,.010,.130,.046],reason:0},
  {name:'DriveWAM',lines:['DriveWAM'],sensor:'1 camera',color:'#9baab7',l2:[.119,.305,.602,.342],collision:[0,.058,.207,.088],reason:0},
  {name:'SimWAM',lines:['SimWAM'],sensor:'1 camera',color:'#9baab7',l2:[.155,.295,.556,.335],collision:[0,0,.104,.035],reason:0},
  {name:'RaPhy · SFT without rationale',lines:['SFT','No rationale'],sensor:'1 camera + radar',color:'#a8bed1',l2:[.093,.263,.544,.300],collision:[0,.039,.181,.073],reason:1},
  {name:'RaPhy · SFT with rationale',lines:['SFT','With rationale'],sensor:'1 camera + radar',color:'#79a478',l2:[.103,.238,.466,.269],collision:[0,.019,.130,.050],reason:1},
  {name:'RaPhy · SFT + GRPO',lines:['SFT + GRPO','Ours'],sensor:'1 camera + radar',color:'#19518b',l2:[.072,.126,.236,.144],collision:[0,0,.042,.014],reason:2}
 ],
 zero:[
  {name:'DiffusionDrive',lines:['DiffusionDrive'],color:'#9baab7',l2:[.270,.540,.900,.570],collision:[.030,.050,.160,.080]},
  {name:'SimWAM',lines:['SimWAM'],color:'#9baab7',l2:[.290,.820,1.770,.960],collision:[0,.030,.110,.050]},
  {name:'RaPhy · SFT without rationale',lines:['SFT','No rationale'],color:'#a8bed1',l2:[.188,.458,.841,.496],collision:[.010,.064,.209,.071]},
  {name:'RaPhy · SFT with rationale',lines:['SFT','With rationale'],color:'#79a478',l2:[.160,.401,.771,.443],collision:[.020,.044,.144,.069]},
  {name:'RaPhy · SFT + GRPO',lines:['SFT + GRPO','Ours'],color:'#19518b',l2:[.157,.385,.722,.422],collision:[.010,.039,.166,.072]}
 ],
 radar:{
  'SFT without rationale':{zero:[.118,.358,.768,.415],random:[.099,.289,.611,.333],original:[.093,.263,.544,.300]},
  'SFT with rationale':{zero:[.113,.276,.553,.314],random:[.196,.436,.827,.486],original:[.103,.238,.466,.269]},
  'SFT + GRPO':{zero:[.119,.285,.566,.323],random:[.159,.401,.791,.450],original:[.072,.126,.236,.144]}
 },
 scenarios:[
  {name:'Lane keeping',base:[.091,.281,.603,.325],ours:[.061,.118,.220,.132]},
  {name:'Lane change',base:[.101,.324,.668,.365],ours:[.079,.141,.287,.169]},
  {name:'Start after stop',base:[.093,.331,.771,.397],ours:[.068,.144,.331,.178]},
  {name:'Pedestrian / cyclist',base:[.102,.353,.751,.401],ours:[.073,.131,.249,.148]},
  {name:'Cut-in',base:[.111,.371,.768,.418],ours:[.079,.150,.273,.168]},
  {name:'Dense traffic',base:[.094,.323,.694,.366],ours:[.071,.121,.232,.141]},
  {name:'Snow',base:[.101,.311,.672,.358],ours:[.071,.132,.254,.149]},
  {name:'Fog',base:[.107,.315,.607,.345],ours:[.071,.141,.213,.141]},
  {name:'Night',base:[.093,.291,.628,.336],ours:[.071,.123,.224,.135]}
 ],
 components:{
  Tokenizer:[
   {name:'Standard',lines:['Standard'],l2:[.328,1.163,2.655,1.382]},
   {name:'Atomic Numeric',lines:['Atomic','Numeric'],l2:[.239,.989,2.418,1.215]},
   {name:'Unit-Integrated',lines:['Unit','Integrated'],l2:[.240,.988,2.412,1.214]},
   {name:'Atomic + Unit',lines:['Atomic','+ Unit'],l2:[.214,.915,2.277,1.135]}
  ],
  'Radar encoder':[
   {name:'Global',lines:['Global'],l2:[.298,1.102,2.585,1.328]},
   {name:'Frame',lines:['Frame'],l2:[.235,.970,2.367,1.191]},
   {name:'Polar',lines:['Polar'],l2:[.246,.997,2.399,1.214]},
   {name:'Frame + Polar',lines:['Frame','+ Polar'],l2:[.225,.957,2.346,1.176]}
  ]
 }
};
