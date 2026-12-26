"""[만두 12/26] GA4 방문자 수 → stats.json (사이트 '지금 n명 보는 중 · 누적 n명')
GA_KEY(서비스 계정 JSON)·GA_PROPERTY(숫자 속성 ID)는 저장소 시크릿. 키 내용은 출력하지 않음"""
import json, os, sys
from google.analytics.data_v1beta import BetaAnalyticsDataClient
from google.analytics.data_v1beta.types import RunRealtimeReportRequest, RunReportRequest, Metric, DateRange

prop = "properties/" + os.environ["GA_PROPERTY"].strip()
cli = BetaAnalyticsDataClient()

def val(resp):
    try: return int(resp.rows[0].metric_values[0].value)
    except Exception: return 0

now = val(cli.run_realtime_report(RunRealtimeReportRequest(property=prop, metrics=[Metric(name="activeUsers")])))
rep = lambda a: val(cli.run_report(RunReportRequest(property=prop, metrics=[Metric(name="totalUsers")], date_ranges=[DateRange(start_date=a, end_date="today")])))
out = {"now": now, "today": rep("today"), "total": rep("2026-12-26")}
json.dump(out, open(sys.argv[1] if len(sys.argv) > 1 else "stats.json", "w"))
print(out)
