"""Download BSE equity-cash UDiFF bhavcopy (one public file per trading day), politely.
Usage: python fetch_bse.py OUTDIR START END [cm|fo]"""
import sys, time, datetime as dt, subprocess, os
out, s, e = sys.argv[1], sys.argv[2], sys.argv[3]; seg = sys.argv[4] if len(sys.argv)>4 else 'cm'
d = dt.date.fromisoformat(s); end = dt.date.fromisoformat(e)
url = {'cm':"https://www.bseindia.com/download/BhavCopy/Equity/BhavCopy_BSE_CM_0_0_0_{}_F_0000.CSV",
       'fo':"https://www.bseindia.com/download/Bhavcopy/Derivative/BhavCopy_BSE_FO_0_0_0_{}_F_0000.CSV"}[seg]
ok=miss=0
while d <= end:
    if d.weekday() < 5:
        f = os.path.join(out, f"BSE_{seg.upper()}_{d:%Y%m%d}.csv")
        if not os.path.exists(f):
            r = subprocess.run(["curl","-s","-m","40","-A","Mozilla/5.0 (academic research)","-H","Referer: https://www.bseindia.com/","-o",f,"-w","%{http_code}",url.format(f"{d:%Y%m%d}")],capture_output=True,text=True)
            if r.stdout!="200" or os.path.getsize(f)<5000 or open(f,'rb').read(15).startswith(b'<'):
                os.remove(f); miss+=1
            else: ok+=1
            time.sleep(1.5)
    d += dt.timedelta(days=1)
print("downloaded",ok,"non-trading/missing",miss)
