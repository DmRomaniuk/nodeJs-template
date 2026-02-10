import { DataSource } from 'typeorm';
import { AppDataSource } from '../data-source';
import { User } from '../entities/user.entity';
import { Product } from '../entities/product.entity';
import { HttpError } from '../utils/httpError';

/**
 * Цей сервіс демонструє різні способи використання транзакцій у PostgreSQL через TypeORM
 * 
 * ЩО ТАКЕ ТРАНЗАКЦІЯ?
 * ====================
 * Транзакція - це група операцій з базою даних, які виконуються як одне ціле.
 * Або всі операції успішні (COMMIT), або жодна не застосовується (ROLLBACK).
 * 
 * НАВІЩО ПОТРІБНІ ТРАНЗАКЦІЇ?
 * ============================
 * 1. Цілісність даних - якщо одна операція провалюється, всі інші скасовуються
 * 2. Консистентність - БД завжди в валідному стані
 * 3. Ізоляція - паралельні транзакції не заважають одна одній
 * 4. Атомарність - або все, або нічого
 * 
 * ПРИКЛАД ІЗ ЖИТТЯ:
 * ==================
 * Переказ грошей між рахунками:
 *   1. Зняти гроші з рахунку А
 *   2. Додати гроші на рахунок Б
 * Якщо крок 2 провалиться, крок 1 має бути скасований!
 */
export class TransactionExampleService {
  private dataSource: DataSource;

  constructor() {
    this.dataSource = AppDataSource;
  }

  /**
   * ПРИКЛАД 1: Простий спосіб - через QueryRunner
   * ===============================================
   * Це найбільш гнучкий спосіб керування транзакціями
   */
  async transferUserData(fromUserId: string, toUserId: string): Promise<void> {
    // Створюємо QueryRunner для керування транзакцією
    const queryRunner = this.dataSource.createQueryRunner();
    
    // Підключаємося до БД
    await queryRunner.connect();
    
    // ПОЧАТОК ТРАНЗАКЦІЇ
    await queryRunner.startTransaction();
    
    try {
      // Операція 1: Знайти користувача-джерело
      const fromUser = await queryRunner.manager.findOne(User, {
        where: { id: fromUserId }
      });
      
      if (!fromUser) {
        throw new HttpError(404, 'Source user not found');
      }

      // Операція 2: Знайти користувача-призначення
      const toUser = await queryRunner.manager.findOne(User, {
        where: { id: toUserId }
      });
      
      if (!toUser) {
        throw new HttpError(404, 'Destination user not found');
      }

      // Операція 3: "Переносимо" вік від одного користувача до іншого
      const ageToTransfer = fromUser.age || 0;
      fromUser.age = 0;
      toUser.age = (toUser.age || 0) + ageToTransfer;

      // Операція 4: Зберігаємо обох користувачів
      await queryRunner.manager.save(fromUser);
      await queryRunner.manager.save(toUser);

      // Якщо все пройшло успішно - COMMIT (підтверджуємо транзакцію)
      await queryRunner.commitTransaction();
      
      console.log('✅ Транзакція успішно завершена!');
    } catch (error) {
      // Якщо щось пішло не так - ROLLBACK (скасовуємо всі зміни)
      await queryRunner.rollbackTransaction();
      
      console.log('❌ Транзакція скасована через помилку!');
      throw error;
    } finally {
      // Завжди відпускаємо з'єднання
      await queryRunner.release();
    }
  }

  /**
   * ПРИКЛАД 2: Компактний спосіб - через transaction()
   * ===================================================
   * TypeORM автоматично створює транзакцію і керує нею
   */
  async createUserAndProduct(userName: string, userEmail: string, productName: string): Promise<{ user: User, product: Product }> {
    return await this.dataSource.transaction(async (transactionalEntityManager) => {
      // Всередині цього блоку всі операції - одна транзакція
      
      // Створюємо користувача
      const user = transactionalEntityManager.create(User, {
        name: userName,
        email: userEmail,
        age: 25
      });
      await transactionalEntityManager.save(user);
      
      // Створюємо продукт
      const product = transactionalEntityManager.create(Product, {
        name: productName,
        price: 99.99,
        stock: 10
      });
      await transactionalEntityManager.save(product);
      
      // Якщо дійдемо до цього місця - автоматичний COMMIT
      // Якщо виникне помилка - автоматичний ROLLBACK
      
      return { user, product };
    });
    // TypeORM сам викличе commit або rollback!
  }

  /**
   * ПРИКЛАД 3: Демонстрація ROLLBACK при помилці
   * =============================================
   * Показує, що відбувається, коли транзакція провалюється
   */
  async demonstrateRollback(userEmail: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Створюємо першого користувача
      const user1 = queryRunner.manager.create(User, {
        name: 'User One',
        email: userEmail,
        age: 30
      });
      await queryRunner.manager.save(user1);
      console.log('✅ Користувач 1 створений (але ще не збережений остаточно)');

      // Створюємо другого користувача з тим самим email (помилка!)
      const user2 = queryRunner.manager.create(User, {
        name: 'User Two',
        email: userEmail, // Дублікат! Має бути унікальним
        age: 25
      });
      await queryRunner.manager.save(user2);
      
      // Цей код не виконається через помилку вище
      await queryRunner.commitTransaction();
    } catch (error) {
      // ❌ ROLLBACK - обидва користувачі НЕ будуть збережені
      await queryRunner.rollbackTransaction();
      console.log('❌ ROLLBACK: Жоден користувач не був збережений!');
      console.log('Причина:', error instanceof Error ? error.message : 'Unknown error');
      throw new HttpError(400, 'Transaction failed: duplicate email');
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * ПРИКЛАД 4: Оновлення кількох продуктів атомарно
   * ================================================
   * Зменшуємо запаси продуктів - або всі, або жодного
   */
  async decreaseProductStock(productUpdates: { productId: string, quantity: number }[]): Promise<void> {
    return await this.dataSource.transaction(async (manager) => {
      for (const update of productUpdates) {
        const product = await manager.findOne(Product, {
          where: { id: update.productId }
        });

        if (!product) {
          throw new HttpError(404, `Product ${update.productId} not found`);
        }

        if (product.stock < update.quantity) {
          // Якщо не вистачає товару - транзакція скасується для ВСІХ продуктів
          throw new HttpError(400, `Not enough stock for product ${product.name}`);
        }

        product.stock -= update.quantity;
        await manager.save(product);
      }
      
      // Якщо дійшли сюди - всі продукти успішно оновлені
      console.log('✅ Всі продукти оновлені успішно!');
    });
  }

  /**
   * ПРИКЛАД 5: Рівні ізоляції транзакцій
   * =====================================
   * PostgreSQL підтримує різні рівні ізоляції для контролю паралельного доступу
   */
  async demonstrateIsolationLevels(userId: string): Promise<User> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    
    // Встановлюємо рівень ізоляції READ COMMITTED (за замовчуванням у PostgreSQL)
    // Інші рівні: SERIALIZABLE, REPEATABLE READ, READ UNCOMMITTED
    await queryRunner.startTransaction('READ COMMITTED');

    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { id: userId }
      });

      if (!user) {
        throw new HttpError(404, 'User not found');
      }

      // Модифікуємо користувача
      user.age = (user.age || 0) + 1;
      await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();
      return user;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * ПРИКЛАД 6: Savepoints (точки збереження)
   * =========================================
   * Дозволяють частково відкотити транзакцію
   */
  async demonstrateSavepoints(): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Створюємо користувача
      const user = queryRunner.manager.create(User, {
        name: 'Test User',
        email: `test-${Date.now()}@example.com`,
        age: 20
      });
      await queryRunner.manager.save(user);
      console.log('✅ Користувач створений');

      // Створюємо точку збереження (savepoint)
      await queryRunner.query('SAVEPOINT my_savepoint');

      try {
        // Спробуємо створити продукт з некоректними даними
        const product = queryRunner.manager.create(Product, {
          name: 'Test',
          price: -100, // Некоректна ціна
          stock: 5
        });
        await queryRunner.manager.save(product);
      } catch (error) {
        // Відкочуємося до savepoint (користувач залишиться, продукт - ні)
        await queryRunner.query('ROLLBACK TO SAVEPOINT my_savepoint');
        console.log('⚠️ Відкат до savepoint - користувач збережений, продукт ні');
      }

      // Продовжуємо транзакцію
      await queryRunner.commitTransaction();
      console.log('✅ Транзакція завершена (користувач збережений)');
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
