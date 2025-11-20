"""
BigQuery setup script for Hire-X.
Creates necessary tables in BigQuery.
"""
from google.cloud import bigquery
try:
    from app.core.config import settings
except ImportError:
    from app.core.config import settings
import os

def setup_bigquery():
    """Create BigQuery dataset and tables."""
    if not settings.BIGQUERY_PROJECT_ID:
        print("BIGQUERY_PROJECT_ID not set. Skipping BigQuery setup.")
        return
    
    client = bigquery.Client(project=settings.BIGQUERY_PROJECT_ID)
    
    # Create dataset
    dataset_id = f"{settings.BIGQUERY_PROJECT_ID}.{settings.BIGQUERY_DATASET}"
    dataset = bigquery.Dataset(dataset_id)
    dataset.location = settings.BIGQUERY_LOCATION
    dataset.description = "Hire-X application data"
    
    try:
        dataset = client.create_dataset(dataset, exists_ok=True)
        print(f"Dataset {dataset_id} created or already exists.")
    except Exception as e:
        print(f"Error creating dataset: {e}")
        return
    
    # Create users table
    table_id = f"{dataset_id}.users"
    schema = [
        bigquery.SchemaField("id", "INT64", mode="REQUIRED"),
        bigquery.SchemaField("email", "STRING", mode="REQUIRED"),
        bigquery.SchemaField("full_name", "STRING", mode="REQUIRED"),
        bigquery.SchemaField("hashed_password", "STRING", mode="NULLABLE"),
        bigquery.SchemaField("google_id", "STRING", mode="NULLABLE"),
        bigquery.SchemaField("picture", "STRING", mode="NULLABLE"),
        bigquery.SchemaField("is_active", "BOOL", mode="REQUIRED"),
        bigquery.SchemaField("created_at", "TIMESTAMP", mode="REQUIRED"),
        bigquery.SchemaField("updated_at", "TIMESTAMP", mode="NULLABLE"),
    ]
    
    table = bigquery.Table(table_id, schema=schema)
    table.description = "Hire-X users table"
    table.time_partitioning = bigquery.TimePartitioning(
        type_=bigquery.TimePartitioningType.DAY,
        field="created_at"
    )
    table.clustering_fields = ["email"]
    
    try:
        table = client.create_table(table, exists_ok=True)
        print(f"Table {table_id} created or already exists.")
    except Exception as e:
        print(f"Error creating table: {e}")
        return
    
    print("BigQuery setup completed successfully!")


if __name__ == "__main__":
    import sys
    import os
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from app.core.config import settings
    setup_bigquery()

