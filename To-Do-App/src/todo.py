from datetime import datetime
from db import get_db_connection, ensure_table_exists
import pymysql


def validate_task(task):
    if len(task) != 5:
        raise ValueError(f"Expected a tuple of length 5, got {len(task)}")
    
    types = tuple(type(x) for x in task)
    allowed_types = [
        (str, str, datetime, datetime, datetime),
        (str, str, datetime, datetime, type(None)),
    ]
    
    if types not in allowed_types:
        raise ValueError(f"Expected a tuple with any of these types: {allowed_types}. Got {types}")


def add(task):
    validate_task(task)
    item, type, started, due, done = task
    try:
        conn = get_db_connection()
        ensure_table_exists(conn)
        
        with conn.cursor() as cursor:
            query = "INSERT INTO ToDoData VALUES (%s, %s, %s, %s, %s)"
            
            cursor.execute(query, (
                item,
                type,
                started.strftime('%Y-%m-%d %H:%M:%S'),
                due.strftime('%Y-%m-%d %H:%M:%S'),
                None if done is None else done.strftime('%Y-%m-%d %H:%M:%S'),
            ))
        conn.commit()
    
    except pymysql.err.IntegrityError as err:
        if err.args[0] == 1062: # duplicate entry
            raise ValueError(f"Item \"{item}\" already exists") from err
        else:
            raise
        
    except pymysql.Error as err:
        print(f"Query Error: {err}")
        raise