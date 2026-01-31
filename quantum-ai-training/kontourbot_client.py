# kontourbot_client.py
import os, time, requests

class KontourBotClient:
    def __init__(self, api_url=None, api_key=None):
        cfg = {
          "api_url": api_url or os.environ.get("KONTOURBOT_API_URL"),
          "api_key": api_key or os.environ.get("KONTOURBOT_API_KEY")
        }
        self.base = cfg["api_url"].rstrip("/")
        self.headers = {
          "Authorization": f"Bearer {cfg['api_key']}",
          "Content-Type": "application/json"
        }

    def submit_job(self, model_spec: dict, training_data: dict) -> str:
        """
        POST /train with model_spec + data → returns job_id
        """
        payload = {"model_spec": model_spec, "training_data": training_data}
        r = requests.post(f"{self.base}/train", json=payload, headers=self.headers)
        r.raise_for_status()
        return r.json()["job_id"]

    def poll_job(self, job_id: str, timeout=600, interval=5) -> dict:
        """
        Poll /train/{job_id}/status until done or timeout.
        Returns {"status": "completed", "result": {...}}
        """
        url = f"{self.base}/train/{job_id}/status"
        start = time.time()
        while time.time() - start < timeout:
            r = requests.get(url, headers=self.headers)
            r.raise_for_status()
            resp = r.json()
            if resp["status"] in ("completed", "failed"):
                return resp
            time.sleep(interval)
        raise TimeoutError(f"Kontour job {job_id} timed out.")