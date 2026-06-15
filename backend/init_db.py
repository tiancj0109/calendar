import pymysql

def create_database():
    print("Trying to connect with root:zhongxinyi...")
    try:
        connection = pymysql.connect(
            host='localhost',
            user='root',
            password='zhongxinyi',
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor
        )
        try:
            with connection.cursor() as cursor:
                cursor.execute("CREATE DATABASE IF NOT EXISTS calendar_db")
                print("SUCCESS: Database 'calendar_db' created.")
        finally:
            connection.close()
    except Exception as e:
        print(f"Failed: {e}")

if __name__ == '__main__':
    create_database()
