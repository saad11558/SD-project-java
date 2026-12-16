package com.driveease.repository;

import com.driveease.entity.Payment;
import com.driveease.entity.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("""
        SELECT p FROM Payment p
        JOIN FETCH p.learner lr
        JOIN FETCH lr.user lu
        JOIN FETCH p.course c
        ORDER BY p.paymentDate DESC, p.id DESC
    """)
    List<Payment> findAllDetailed();

    @Query("""
        SELECT p FROM Payment p
        JOIN FETCH p.learner lr
        JOIN FETCH lr.user lu
        JOIN FETCH p.course c
        WHERE lr.id = :learnerId
        ORDER BY p.paymentDate DESC, p.id DESC
    """)
    List<Payment> findByLearnerIdDetailed(@Param("learnerId") Long learnerId);

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status IN ('PAID', 'PARTIAL')")
    BigDecimal sumCollectedRevenue();

    @Query("SELECT COALESCE(SUM(p.totalCourseFee - p.amount), 0) FROM Payment p WHERE p.status IN ('PENDING', 'PARTIAL')")
    BigDecimal sumPendingDues();

    long countByStatus(PaymentStatus status);
}
