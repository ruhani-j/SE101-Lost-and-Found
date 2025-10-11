from dotenv import load_dotenv
import os
import pymysql

load_dotenv()


def get_db_connection():
    try:
        connection = pymysql.connect(
            host     = os.getenv('hostname'),
            user     = os.getenv('username'),
            database = os.getenv('database'),
            password = os.getenv('password'))
        
        return connection

    except pymysql.Error as err:
        print(f"Error: {err}")
        return None


def ensure_table_exists(conn: pymysql.Connection):
    try:
        with conn.cursor() as cursor:
            cursor = conn.cursor()
            
            queries = [
                f"use {os.getenv('database')};",
                """CREATE TABLE IF NOT EXISTS ToDoData(
                    item VARCHAR(255) NOT NULL PRIMARY KEY,
                    type VARCHAR(255) NOT NULL,
                    started DATETIME NOT NULL,
                    due DATETIME NOT NULL,
                    done DATETIME,
                    userid VARCHAR(255) NOT NULL
                )""",
            ]
            
            for query in queries:
                cursor.execute(query)

    except pymysql.Error as err:
        print(f"Query Error: {err}")