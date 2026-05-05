from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

# 1. Команда: Відкриття браузера та сторінки
driver = webdriver.Chrome()
driver.maximize_window()
driver.get("http://127.0.0.1:5500/TESTING_LABS/index.html")

try:
    # 2. Команда: Взаємодія з елементами (Авторизація)
    email_field = driver.find_element(By.ID, "login-email")
    email_field.clear()
    email_field.send_keys("user@mail.com")

    password_field = driver.find_element(By.ID, "login-password")
    password_field.clear()
    password_field.send_keys("123456")

    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

    # 3. Команда: Явне очікування (WebDriverWait)
    # Чекаємо, поки з'явиться заголовок кабінету (підтвердження входу)
    wait = WebDriverWait(driver, 10)
    dashboard_title = wait.until(EC.presence_of_element_located((By.ID, "dashboard-title")))
    
    print(f"Успішно увійшли: {dashboard_title.text}")

    # Тестуємо новий функціонал: Пошук
    search_input = driver.find_element(By.ID, "search-receiver")
    search_input.send_keys("Марія")
    
    time.sleep(2) # Щоб ти встиг побачити результат фільтрації
    print("Тест пошуку завершено.")

finally:
    driver.quit()