function eligibleBatchAssets(assets,ids,protectConfirmed=true){let chosenIds=new Set(ids);return assets.filter(a=>chosenIds.has(a.id)&&(!protectConfirmed||!a.manualConfirmed))}
if(typeof module!=='undefined')module.exports={eligibleBatchAssets};
