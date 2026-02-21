package org.example.persistence;

import javax.ejb.Stateless;
import javax.persistence.EntityManager;
import javax.persistence.NoResultException;
import javax.persistence.PersistenceContext;

@Stateless
public class UserRepository {
    @PersistenceContext(unitName = "lab4PU")
    private EntityManager entityManager;

    public UserEntity save(UserEntity user) {
        entityManager.persist(user);
        return user;
    }

    public UserEntity findByLogin(String login) {
        try {
            return entityManager.createQuery("select u from UserEntity u where u.login = :login", UserEntity.class)
                    .setParameter("login", login)
                    .getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
    }

    public UserEntity findById(Long id) {
        return entityManager.find(UserEntity.class, id);
    }
}
