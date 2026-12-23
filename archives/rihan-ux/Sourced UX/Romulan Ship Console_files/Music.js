var isDOM = document.getElementById?true:false;
var isIE = (navigator.appVersion.indexOf("MSIE")!=-1 && document.all)? true:false;
if ( isDOM ) {
	if ( isIE && parent.document.getElementById('SoundFlag').value == 'PLAY' ) document.write("<embed ID=Sound AUTOSTART=TRUE LOOP=FALSE HIDDEN=TRUE src='"+Source+"'></embed>");
	if ( isIE && parent.document.getElementById('SoundFlag').value == 'STOP' ) document.write("<embed ID=Sound AUTOSTART=FALSE LOOP=FALSE HIDDEN=TRUE src='"+Source+"'></embed>");
	if ( ! isIE ) document.write("<embed ID=Sound AUTOSTART=TRUE LOOP=FALSE HIDDEN=TRUE src='"+Source+"'></embed>");
	if ( parent.document.getElementById('MouseFlag').value == 'SHOW' ) document.getElementById('Cursor').style.display = 'block';
}
