FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --only-binary :all: --require-hashes -r requirements.txt
COPY app.py harness.py SYSTEM.md ./
# The app writes its log here, and it does not run as root.
RUN useradd app && chown app /app
USER app
EXPOSE 8080
CMD ["python", "app.py"]
